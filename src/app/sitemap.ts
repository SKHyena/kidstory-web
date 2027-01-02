import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { guidePath, guidePosts } from "@/content/guide/posts";
import { classicPath, getClassics } from "@/lib/classics";

/**
 * 공개 라우트, 발행한 가이드, 지금 볼 수 있는 명작 동화를 노출한다.
 * 명작 목록을 못 받아 와도 사이트맵은 내보낸다(명작만 빠진다).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const classics = await getClassics().catch(() => []);
  const guides = guidePosts.flatMap((post) => post.date
    ? [{ url: `${SITE_URL}${guidePath(post.slug)}`, lastModified: post.updated ?? post.date }]
    : []);
  const guideLastModified = guides.map((entry) => entry.lastModified).sort().pop();

  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/account-deletion`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/guide`, lastModified: guideLastModified },
    ...guides,
    { url: `${SITE_URL}/stories`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    ...classics.map((classic) => ({
      url: `${SITE_URL}${classicPath(classic.id)}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
