import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { courseSlug, siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = ["/", "/about", "/learn", "/learning-methodology", "/ai-tutor", "/faq", "/contact", "/privacy", "/terms"];
  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: siteUrl(path),
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.6,
  }));

  const courses = await db.course.findMany({
    where: { status: "PUBLISHED" },
    select: { id: true, title: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });

  return [
    ...staticEntries,
    ...courses.map((course) => ({
      url: siteUrl(`/learn/${courseSlug(course.title, course.id)}`),
      lastModified: course.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
