import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { absoluteUrl, courseSlug } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = [
    { url: absoluteUrl("/"), changeFrequency: "weekly" as const, priority: 1 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly" as const, priority: 0.7 },
    { url: absoluteUrl("/courses"), changeFrequency: "daily" as const, priority: 0.9 },
    { url: absoluteUrl("/faq"), changeFrequency: "monthly" as const, priority: 0.5 },
    { url: absoluteUrl("/contact"), changeFrequency: "monthly" as const, priority: 0.5 },
    { url: absoluteUrl("/privacy"), changeFrequency: "yearly" as const, priority: 0.2 },
    { url: absoluteUrl("/terms"), changeFrequency: "yearly" as const, priority: 0.2 },
    { url: absoluteUrl("/learning-methodology"), changeFrequency: "monthly" as const, priority: 0.6 },
    { url: absoluteUrl("/ai-tutor"), changeFrequency: "monthly" as const, priority: 0.6 },
  ];
  const courses = await db.course.findMany({
    where: { status: "PUBLISHED" },
    select: { title: true, courseCode: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
  return [
    ...staticPages,
    ...courses.map((course) => ({
      url: absoluteUrl(`/courses/${courseSlug(course.title, course.courseCode)}`),
      lastModified: course.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
