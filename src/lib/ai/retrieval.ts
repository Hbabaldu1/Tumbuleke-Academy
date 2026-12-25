import { db } from "@/lib/db";

export type RetrievedCourseMaterial = { title: string; lesson: string; content: string; sourceUri: string | null; score: number };

const stopWords = new Set(["about", "after", "again", "also", "because", "could", "does", "from", "have", "into", "just", "more", "please", "that", "their", "them", "there", "this", "what", "when", "where", "which", "with", "would"]);

export function rankCourseMaterials<T extends { title: string; lesson: string; content: string; sourceUri: string | null }>(materials: T[], query: string, limit = 4): Array<T & { score: number }> {
  const terms = [...new Set((query.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []).filter((word) => !stopWords.has(word)))];
  if (!terms.length) return [];
  return materials
    .map((material) => {
      const title = material.title.toLowerCase();
      const lesson = material.lesson.toLowerCase();
      const content = material.content.toLowerCase();
      const score = terms.reduce((total, term) => total + (title.includes(term) ? 5 : 0) + (lesson.includes(term) ? 3 : 0) + (content.includes(term) ? 1 : 0), 0);
      return { ...material, score };
    })
    .filter((material) => material.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
}

export async function retrievePublishedCourseMaterials(courseId: string, query: string) {
  const candidates = await db.courseMaterial.findMany({
    where: { published: true, lesson: { is: { published: true, module: { is: { courseId, published: true } } } } },
    include: { lesson: { select: { title: true } } },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });
  const ranked = rankCourseMaterials(candidates.map((material) => ({
    title: material.title,
    lesson: material.lesson.title,
    content: material.content.slice(0, 10000),
    sourceUri: material.sourceUri,
  })), query);
  return ranked.map((material) => ({ ...material, content: material.content.slice(0, 2500) }));
}
