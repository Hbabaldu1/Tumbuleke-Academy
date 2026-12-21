import bcrypt from "bcryptjs";
import { PrismaClient, RoleName } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  await db.aIConfiguration.upsert({
    where: { key: "default" },
    update: {},
    create: { key: "default", enabled: true, model: "gemini-2.5-flash", dailyLimit: 30, maxOutputTokens: 800, temperature: 0.5 },
  });
  const category = await db.courseCategory.upsert({ where: { name: "Digital Skills" }, update: {}, create: { name: "Digital Skills" } });
  await db.course.upsert({
    where: { courseCode: "DIG-101" }, update: {},
    create: { courseCode: "DIG-101", title: "Digital Foundations", description: "Build practical confidence with computers, the internet and essential digital tools.", categoryId: category.id, level: "Beginner", instructorName: "Tumbuleke Academy", duration: "4 weeks", objectives: "Use common digital tools safely and confidently.", prerequisites: "No prior experience required.", status: "PUBLISHED", enrollmentOpen: true }
  });
  const adminPhone = process.env.SEED_ADMIN_PHONE;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (adminPhone && adminPassword) {
    const admin = await db.user.upsert({ where: { phone: adminPhone }, update: {}, create: { studentId: "TA-ADMIN-001", phone: adminPhone, passwordHash: await bcrypt.hash(adminPassword, 12), status: "ACTIVE", phoneVerified: true, profile: { create: { firstName: "Academy", lastName: "Administrator" } } } });
    await db.userRole.upsert({ where: { userId_role: { userId: admin.id, role: RoleName.SUPER_ADMIN } }, update: {}, create: { userId: admin.id, role: RoleName.SUPER_ADMIN } });
  }
}

main().finally(() => db.$disconnect());
