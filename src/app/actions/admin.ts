"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function setStudentStatusAction(formData: FormData) {
  const admin = await requireRole(["SUPER_ADMIN", "ACADEMY_ADMIN"]);
  const userId = String(formData.get("userId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!["ACTIVE", "SUSPENDED", "PENDING"].includes(status)) throw new Error("Invalid status.");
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
  await db.course.update({where:{id:courseId}, data:{status: publish ? "PUBLISHED" : "DRAFT", enrollmentOpen:publish}});
  await db.auditLog.create({data:{actorId:admin.id, action:publish ? "COURSE_PUBLISHED":"COURSE_UNPUBLISHED", entityType:"Course", entityId:courseId}});
  revalidatePath("/admin/courses");
}
