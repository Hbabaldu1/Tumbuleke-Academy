"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function createCurriculumItemAction(formData: FormData) {
  const admin = await requireRole(["SUPER_ADMIN", "ACADEMY_ADMIN", "INSTRUCTOR"]);
  const courseId = String(formData.get("courseId") ?? "");
  const moduleTitle = String(formData.get("moduleTitle") ?? "").trim();
  const lessonTitle = String(formData.get("lessonTitle") ?? "").trim();
  const lessonSummary = String(formData.get("lessonSummary") ?? "").trim();
  const materialTitle = String(formData.get("materialTitle") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const sourceUri = String(formData.get("sourceUri") ?? "").trim();
  if (
    !courseId ||
    moduleTitle.length < 2 ||
    moduleTitle.length > 160 ||
    lessonTitle.length < 2 ||
    lessonTitle.length > 160 ||
    lessonSummary.length > 1000 ||
    materialTitle.length < 2 ||
    materialTitle.length > 160 ||
    content.length < 20 ||
    content.length > 12000
  ) {
    throw new Error("Curriculum fields are invalid.");
  }
  if (sourceUri && (!/^https:\/\//i.test(sourceUri) || sourceUri.length > 500)) {
    throw new Error("Source references must use HTTPS and be under 500 characters.");
  }
  const course = await db.course.findUnique({ where: { id: courseId }, select: { id: true } });
  if (!course) throw new Error("Course not found.");
  const publish = formData.get("publish") === "on";
  const courseModule = await db.courseModule.create({
    data: {
      courseId,
      title: moduleTitle,
      published: publish,
      lessons: {
        create: {
          title: lessonTitle,
          summary: lessonSummary || null,
          published: publish,
          materials: {
            create: { title: materialTitle, content, sourceUri: sourceUri || null, published: publish },
          },
        },
      },
    },
  });
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: publish ? "COURSE_MATERIAL_PUBLISHED" : "COURSE_MATERIAL_CREATED",
      entityType: "CourseModule",
      entityId: courseModule.id,
    },
  });
  revalidatePath(`/admin/courses/${courseId}/curriculum`);
  revalidatePath("/tutor");
}

export async function setCurriculumPublishedAction(formData: FormData) {
  const admin = await requireRole(["SUPER_ADMIN", "ACADEMY_ADMIN", "INSTRUCTOR"]);
  const materialId = String(formData.get("materialId") ?? "");
  const publish = formData.get("publish") === "true";
  const material = await db.courseMaterial.findUnique({
    where: { id: materialId },
    include: { lesson: { include: { module: { include: { course: true } } } } },
  });
  if (!material) throw new Error("Course material not found.");
  if (publish && material.lesson.module.course.status !== "PUBLISHED") {
    throw new Error("Publish the course before publishing its tutor materials.");
  }
  await db.$transaction([
    db.courseModule.update({ where: { id: material.lesson.moduleId }, data: { published: publish } }),
    db.courseLesson.update({ where: { id: material.lessonId }, data: { published: publish } }),
    db.courseMaterial.update({ where: { id: materialId }, data: { published: publish } }),
    db.auditLog.create({
      data: {
        actorId: admin.id,
        action: publish ? "COURSE_MATERIAL_PUBLISHED" : "COURSE_MATERIAL_UNPUBLISHED",
        entityType: "CourseMaterial",
        entityId: materialId,
      },
    }),
  ]);
  revalidatePath(`/admin/courses/${material.lesson.module.courseId}/curriculum`);
}
