import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { guidePath, guidePosts } from "@/content/guide/posts";

/**
 * 공개 라우트와 발행한 가이드만 노출한다. /stories는 당분간 색인 대상에서 제외한다.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const guides = guidePosts.flatMap((post) => post.date
    ? [{ url: `${SITE_URL}${guidePath(post.slug)}`, lastModified: post.date }]
    : []);
  const guideLastModified = guides.map((entry) => entry.lastModified).sort().pop();

  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/account-deletion`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/guide`, lastModified: guideLastModified },
    ...guides,
  ];
}
