"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { preferencesSchema } from "@/lib/validation";

export async function saveProfileAction(formData: FormData) {
  const user = await requireUser();
  const firstName = String(formData.get("firstName") ?? "").trim();
  const middleName = String(formData.get("middleName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  if (firstName.length < 2 || lastName.length < 2) throw new Error("First and last names are required.");
  await db.studentProfile.update({ where: { userId: user.id }, data: { firstName, middleName: middleName || null, lastName, state: String(formData.get("state") ?? "") || null, localGovernmentArea: String(formData.get("localGovernmentArea") ?? "") || null, profileCompleted: true } });
  await db.onboardingProgress.update({ where: { userId: user.id }, data: { currentStep: 3 } });
  redirect("/onboarding");
}

export async function savePreferencesAction(formData: FormData) {
  const user = await requireUser();
  const parsed = preferencesSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) throw new Error("Please complete all learning preference fields.");
  await db.learningPreferences.upsert({ where: { userId: user.id }, update: parsed.data, create: { userId: user.id, ...parsed.data } });
  await db.onboardingProgress.update({ where: { userId: user.id }, data: { currentStep: 4 } });
  redirect("/onboarding");
}

export async function saveObjectivesAction(formData: FormData) {
  const user = await requireUser();
  const objective = String(formData.get("objective") ?? "").trim();
  if (objective.length < 5) throw new Error("Describe at least one learning objective.");
  await db.learningObjective.deleteMany({ where: { userId: user.id } });
  await db.learningObjective.create({ data: { userId: user.id, objective } });
  await db.onboardingProgress.update({ where: { userId: user.id }, data: { currentStep: 5 } });
  redirect("/onboarding");
}

export async function enrolAction(formData: FormData) {
  const user = await requireUser();
  const courseId = String(formData.get("courseId") ?? "");
  const course = await db.course.findUnique({ where: { id: courseId } });
  if (!course || course.status !== "PUBLISHED" || !course.enrollmentOpen) throw new Error("This course is not available for enrolment.");
  await db.courseEnrollment.upsert({ where: { userId_courseId: { userId: user.id, courseId } }, update: { status: "ACTIVE" }, create: { userId: user.id, courseId, status: "ACTIVE" } });
  await db.auditLog.create({ data: { actorId: user.id, action: "COURSE_ENROLLED", entityType: "Course", entityId: courseId } });
  redirect("/onboarding");
}

export async function finishOnboardingAction() {
  const user = await requireUser();
  await db.onboardingProgress.update({ where: { userId: user.id }, data: { completed: true, completedAt: new Date(), currentStep: 7 } });
  await db.user.update({ where: { id: user.id }, data: { status: "ACTIVE" } });
  redirect("/dashboard");
}
