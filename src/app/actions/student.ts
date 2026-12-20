"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, hashPassword, requireUser, verifyPassword } from "@/lib/auth";
import { passwordSchema, preferencesSchema } from "@/lib/validation";
import { canUseOnboardingAction, nextOnboardingStep } from "@/lib/onboarding-state";

export async function saveProfileAction(formData: FormData) {
  const user = await requireUser();
  const progress = await db.onboardingProgress.findUnique({ where: { userId: user.id } });
  if (progress?.currentStep !== 2) throw new Error("Profile is not the current onboarding step.");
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
  const progress = await db.onboardingProgress.findUnique({ where: { userId: user.id } });
  if (progress?.currentStep !== 3) throw new Error("Preferences are not the current onboarding step.");
  const parsed = preferencesSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) throw new Error("Please complete all learning preference fields.");
  await db.learningPreferences.upsert({ where: { userId: user.id }, update: parsed.data, create: { userId: user.id, ...parsed.data } });
  await db.onboardingProgress.update({ where: { userId: user.id }, data: { currentStep: 4 } });
  redirect("/onboarding");
}

export async function saveObjectivesAction(formData: FormData) {
  const user = await requireUser();
  const progress = await db.onboardingProgress.findUnique({ where: { userId: user.id } });
  if (progress?.currentStep !== 4) throw new Error("Objectives are not the current onboarding step.");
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
  const existing = await db.courseEnrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId } } });
  if (existing) throw new Error("You already have an enrolment record for this course.");
  await db.courseEnrollment.create({ data: { userId: user.id, courseId, status: "ACTIVE" } });
  await db.auditLog.create({ data: { actorId: user.id, action: "COURSE_ENROLLED", entityType: "Course", entityId: courseId } });
  redirect("/onboarding");
}

export async function finishOnboardingAction() {
  const user = await requireUser();
  const progress = await db.onboardingProgress.findUnique({ where: { userId: user.id } });
  if (progress?.currentStep !== 7) throw new Error("Complete the onboarding steps before finishing.");
  await db.onboardingProgress.update({ where: { userId: user.id }, data: { completed: true, completedAt: new Date(), currentStep: 7 } });
  await db.user.update({ where: { id: user.id }, data: { status: "ACTIVE" } });
  redirect("/dashboard");
}

export async function advanceOnboardingAction() {
  const user = await requireUser();
  const progress = await db.onboardingProgress.findUnique({ where: { userId: user.id } });
  if (!progress || progress.currentStep !== 5 || !canUseOnboardingAction(progress.currentStep, progress.completed, "continue")) throw new Error("Course discovery is not the current onboarding step.");
  await db.onboardingProgress.update({ where: { userId: user.id }, data: { currentStep: nextOnboardingStep(progress.currentStep, "continue") } });
  redirect("/onboarding");
}

export async function backOnboardingAction() {
  const user = await requireUser();
  const progress = await db.onboardingProgress.findUnique({ where: { userId: user.id } });
  if (!progress || progress.completed) redirect("/dashboard");
  if (!canUseOnboardingAction(progress.currentStep, progress.completed, "back")) throw new Error("The onboarding step cannot move backward.");
  await db.onboardingProgress.update({ where: { userId: user.id }, data: { currentStep: nextOnboardingStep(progress.currentStep, "back") } });
  redirect("/onboarding");
}

export async function skipOnboardingAction() {
  const user = await requireUser();
  const progress = await db.onboardingProgress.findUnique({ where: { userId: user.id } });
  if (!progress || !canUseOnboardingAction(progress.currentStep, progress.completed, "skip")) throw new Error("This onboarding step cannot be skipped.");
  await db.onboardingProgress.update({ where: { userId: user.id }, data: { currentStep: nextOnboardingStep(progress.currentStep, "skip") } });
  redirect("/onboarding");
}

export async function updateProfileAction(formData: FormData) {
  const user = await requireUser();
  const firstName = String(formData.get("firstName") ?? "").trim();
  const middleName = String(formData.get("middleName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const state = String(formData.get("state") ?? "").trim();
  const localGovernmentArea = String(formData.get("localGovernmentArea") ?? "").trim();
  const residentialAddress = String(formData.get("residentialAddress") ?? "").trim();
  if (firstName.length < 2 || firstName.length > 60 || lastName.length < 2 || lastName.length > 60 || middleName.length > 60 || state.length > 100 || localGovernmentArea.length > 100 || residentialAddress.length > 300) {
    throw new Error("Profile fields are invalid.");
  }
  await db.studentProfile.update({ where: { userId: user.id }, data: { firstName, middleName: middleName || null, lastName, state: state || null, localGovernmentArea: localGovernmentArea || null, residentialAddress: residentialAddress || null, profileCompleted: true } });
  await db.auditLog.create({ data: { actorId: user.id, action: "PROFILE_UPDATED", entityType: "StudentProfile", entityId: user.id } });
  redirect("/profile");
}

export async function updatePreferencesAction(formData: FormData) {
  const user = await requireUser();
  const parsed = preferencesSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) throw new Error("Learning preference values are invalid.");
  await db.learningPreferences.upsert({ where: { userId: user.id }, update: parsed.data, create: { userId: user.id, ...parsed.data } });
  redirect("/profile");
}

export async function updateObjectiveAction(formData: FormData) {
  const user = await requireUser();
  const objective = String(formData.get("objective") ?? "").trim();
  if (objective.length < 5 || objective.length > 1000) throw new Error("Objective must be between 5 and 1000 characters.");
  const existing = await db.learningObjective.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "asc" } });
  if (existing) await db.learningObjective.update({ where: { id: existing.id }, data: { objective } });
  else await db.learningObjective.create({ data: { userId: user.id, objective } });
  redirect("/profile");
}

export async function changePasswordAction(formData: FormData) {
  const user = await requireUser();
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmation = String(formData.get("passwordConfirmation") ?? "");
  if (!await verifyPassword(currentPassword, user.passwordHash)) throw new Error("Current password is incorrect.");
  if (!passwordSchema.safeParse(newPassword).success || newPassword !== confirmation) throw new Error("The new password does not meet the password policy or does not match.");
  await db.$transaction(async (transaction) => {
    await transaction.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(newPassword) } });
    await transaction.session.deleteMany({ where: { userId: user.id } });
    await transaction.auditLog.create({ data: { actorId: user.id, action: "PASSWORD_CHANGED", entityType: "User", entityId: user.id } });
  });
  await createSession(user.id);
  redirect("/profile");
}
