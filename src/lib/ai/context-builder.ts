import { db } from "@/lib/db";

export async function buildTutorContext(userId: string, courseId?: string) {
  const [user, enrollments, preferences, objectives] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, include: { profile: true } }),
    db.courseEnrollment.findMany({ where: { userId, status: { in: ["ACTIVE", "COMPLETED"] } }, include: { course: true }, orderBy: { enrolledAt: "desc" } }),
    db.learningPreferences.findUnique({ where: { userId } }),
    db.learningObjective.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
  ]);
  if (!user) throw new Error("Student not found.");

  const selectedEnrollment = courseId
    ? enrollments.find((entry) => entry.courseId === courseId)
    : enrollments[0];
  if (courseId && !selectedEnrollment) throw new Error("Course access denied.");

  let materials: Array<{ title: string; content: string; lesson: string; sourceUri: string | null }> = [];
  let course: typeof selectedEnrollment.course | null = null;
  if (selectedEnrollment) {
    course = selectedEnrollment.course;
    const modules = await db.courseModule.findMany({
      where: { courseId: selectedEnrollment.courseId, published: true },
      include: { lessons: { where: { published: true }, include: { materials: { where: { published: true } } }, orderBy: { position: "asc" } } },
      orderBy: { position: "asc" },
    });
    materials = modules.flatMap((module) => module.lessons.flatMap((lesson) => lesson.materials.map((material) => ({
      title: material.title,
      content: material.content.slice(0, 6000),
      lesson: lesson.title,
      sourceUri: material.sourceUri,
    }))));
  }

  const profileName = user.profile ? `${user.profile.firstName} ${user.profile.middleName ? `${user.profile.middleName} ` : ""}${user.profile.lastName}` : "Student";
  const context = {
    studentName: profileName,
    studentId: user.studentId,
    course: course ? { id: course.id, title: course.title, level: course.level, description: course.description } : null,
    objectives: objectives.map((item) => item.objective),
    preferences: preferences ? { interests: preferences.interests, language: preferences.preferredLanguage, level: preferences.level, format: preferences.preferredFormat } : null,
    enrolledCourses: enrollments.map((entry) => ({ id: entry.courseId, title: entry.course.title, level: entry.course.level })),
    publishedMaterials: materials,
  };

  const materialText = materials.length
    ? `AUTHORIZED PUBLISHED COURSE MATERIALS:\n${materials.map((item, index) => `[${index + 1}] Lesson: ${item.lesson}\nTitle: ${item.title}\n${item.content}${item.sourceUri ? `\nSource: ${item.sourceUri}` : ""}`).join("\n\n")}`
    : "AUTHORIZED PUBLISHED COURSE MATERIALS: None supplied. Do not claim an official lesson source exists.";

  return `STUDENT CONTEXT (authorized for this conversation):\nName: ${context.studentName}\nStudent ID: ${context.studentId}\nSelected course: ${course ? `${course.title} (${course.level})` : "No authorized course selected"}\nEnrolled courses: ${context.enrolledCourses.map((item) => `${item.title} (${item.level})`).join("; ") || "None"}\nLearning objectives: ${context.objectives.join("; ") || "Not recorded"}\nLearning preferences: ${context.preferences ? `${context.preferences.language ?? "Not set"}, ${context.preferences.level ?? "Not set"}, ${context.preferences.format ?? "Not set"}` : "Not recorded"}\n\n${materialText}`;
}
