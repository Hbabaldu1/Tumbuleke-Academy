"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function setStudentStatusAction(formData: FormData) {
  const admin = await requireRole(["SUPER_ADMIN", "ACADEMY_ADMIN"]);
  const userId = String(formData.get("userId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!["ACTIVE", "SUSPENDED", "PENDING"].includes(status)) throw new Error("Invalid status.");
  if (status === "ACTIVE") {
    const user = await db.user.findUnique({ where: { id: userId }, select: { phoneVerified: true } });
    if (!user?.phoneVerified) throw new Error("A student must verify their phone before activation.");
  }
  await db.user.update({ where:{id:userId}, data:{status: status as "ACTIVE" | "SUSPENDED" | "PENDING"} });
  await db.auditLog.create({data:{actorId:admin.id, action:"STUDENT_STATUS_CHANGED", entityType:"User", entityId:userId, metadata:JSON.stringify({status})}});
  revalidatePath("/admin/students");
}

export async function createCourseAction(formData: FormData) {
  const admin = await requireRole(["SUPER_ADMIN", "ACADEMY_ADMIN"]);
  const title = String(formData.get("title") ?? "").trim();
  const courseCode = String(formData.get("courseCode") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!title || !courseCode || !description) throw new Error("Title, code and description are required.");
  const categoryName = String(formData.get("category") ?? "General").trim() || "General";
  const category = await db.courseCategory.upsert({where:{name:categoryName}, update:{}, create:{name:categoryName}});
  const course = await db.course.create({data:{courseCode,title,description,categoryId:category.id,level:String(formData.get("level") ?? "Beginner"),instructorName:String(formData.get("instructorName") ?? "")||null,duration:String(formData.get("duration") ?? "")||null,prerequisites:String(formData.get("prerequisites") ?? "")||null,status:"DRAFT",enrollmentOpen:false}});
  await db.auditLog.create({data:{actorId:admin.id, action:"COURSE_CREATED", entityType:"Course", entityId:course.id}});
  revalidatePath("/admin/courses");
}

export async function publishCourseAction(formData: FormData) {
  const admin = await requireRole(["SUPER_ADMIN", "ACADEMY_ADMIN"]);
  const courseId = String(formData.get("courseId") ?? "");
  const publish = formData.get("publish") === "true";
  const status = publish ? "PUBLISHED" : "DRAFT";
  await db.course.update({where:{id:courseId}, data:{status, enrollmentOpen:publish}});
  await db.auditLog.create({data:{actorId:admin.id, action:publish ? "COURSE_PUBLISHED":"COURSE_UNPUBLISHED", entityType:"Course", entityId:courseId}});
  revalidatePath("/admin/courses");
}

export async function updateStudentAction(formData: FormData) {
  const admin = await requireRole(["SUPER_ADMIN", "ACADEMY_ADMIN"]);
  const userId = String(formData.get("userId") ?? "");
  const firstName = String(formData.get("firstName") ?? "").trim();
  const middleName = String(formData.get("middleName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const state = String(formData.get("state") ?? "").trim();
  const lga = String(formData.get("localGovernmentArea") ?? "").trim();
  if (!userId || firstName.length < 2 || firstName.length > 60 || lastName.length < 2 || lastName.length > 60 || middleName.length > 60 || state.length > 100 || lga.length > 100) throw new Error("Student profile fields are invalid.");
  await db.studentProfile.update({ where: { userId }, data: { firstName, middleName: middleName || null, lastName, state: state || null, localGovernmentArea: lga || null } });
  await db.auditLog.create({ data: { actorId: admin.id, action: "ADMIN_STUDENT_PROFILE_UPDATED", entityType: "StudentProfile", entityId: userId } });
  revalidatePath("/admin/students");
  revalidatePath(`/admin/students/${userId}`);
}

export async function updateCourseAction(formData: FormData) {
  const admin = await requireRole(["SUPER_ADMIN", "ACADEMY_ADMIN"]);
  const courseId = String(formData.get("courseId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categoryName = String(formData.get("category") ?? "").trim();
  const level = String(formData.get("level") ?? "");
  if (!courseId || title.length < 3 || title.length > 160 || description.length < 10 || description.length > 5000 || !categoryName || categoryName.length > 100 || !["Beginner", "Intermediate", "Advanced"].includes(level)) throw new Error("Course details are invalid.");
  const category = await db.courseCategory.upsert({ where: { name: categoryName }, update: {}, create: { name: categoryName } });
  await db.course.update({ where: { id: courseId }, data: { title, description, categoryId: category.id, level, instructorName: String(formData.get("instructorName") ?? "").trim() || null, duration: String(formData.get("duration") ?? "").trim() || null, objectives: String(formData.get("objectives") ?? "").trim() || null, prerequisites: String(formData.get("prerequisites") ?? "").trim() || null } });
  await db.auditLog.create({ data: { actorId: admin.id, action: "COURSE_UPDATED", entityType: "Course", entityId: courseId } });
  revalidatePath("/admin/courses");
}

export async function setCourseStatusAction(formData: FormData) {
  const admin = await requireRole(["SUPER_ADMIN", "ACADEMY_ADMIN"]);
  const courseId = String(formData.get("courseId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!["DRAFT", "PUBLISHED", "ARCHIVED"].includes(status)) throw new Error("Invalid course status.");
  const allowed = status as "DRAFT" | "PUBLISHED" | "ARCHIVED";
  await db.course.update({ where: { id: courseId }, data: { status: allowed, enrollmentOpen: allowed === "PUBLISHED" && formData.get("enrollmentOpen") === "true" } });
  await db.auditLog.create({ data: { actorId: admin.id, action: `COURSE_${allowed}`, entityType: "Course", entityId: courseId } });
  revalidatePath("/admin/courses");
  revalidatePath("/courses");
}

export async function adminEnrolStudentAction(formData: FormData) {
  const admin = await requireRole(["SUPER_ADMIN", "ACADEMY_ADMIN"]);
  const userId = String(formData.get("userId") ?? "");
  const courseId = String(formData.get("courseId") ?? "");
  const [student, course] = await Promise.all([
    db.user.findFirst({ where: { id: userId, status: "ACTIVE", phoneVerified: true, roles: { some: { role: "STUDENT" } } } }),
    db.course.findFirst({ where: { id: courseId, status: "PUBLISHED", enrollmentOpen: true } }),
  ]);
  if (!student || !course) throw new Error("The student or course is not eligible for enrolment.");
  const existing = await db.courseEnrollment.findUnique({ where: { userId_courseId: { userId, courseId } } });
  if (existing) throw new Error("This student already has an enrolment record for the course.");
  await db.courseEnrollment.create({ data: { userId, courseId, status: "ACTIVE" } });
  await db.auditLog.create({ data: { actorId: admin.id, action: "ADMIN_ENROLLED_STUDENT", entityType: "CourseEnrollment", entityId: `${userId}:${courseId}` } });
  revalidatePath("/admin/enrollments");
}

export async function cancelEnrollmentAction(formData: FormData) {
  const admin = await requireRole(["SUPER_ADMIN", "ACADEMY_ADMIN"]);
  const enrollmentId = String(formData.get("enrollmentId") ?? "");
  const existing = await db.courseEnrollment.findUnique({ where: { id: enrollmentId }, select: { id: true } });
  if (!existing) throw new Error("The enrolment does not exist.");
  const enrollment = await db.courseEnrollment.updateMany({ where: { id: enrollmentId, status: { in: ["ACTIVE", "PENDING"] } }, data: { status: "CANCELLED" } });
  if (enrollment.count !== 1) throw new Error("The enrolment is not active or no longer exists.");
  await db.auditLog.create({ data: { actorId: admin.id, action: "ENROLLMENT_CANCELLED", entityType: "CourseEnrollment", entityId: existing.id } });
  revalidatePath("/admin/enrollments");
  revalidatePath("/dashboard");
}
