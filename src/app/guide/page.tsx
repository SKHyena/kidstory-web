import type { Metadata } from "next";
import { guidePath, publishedPosts, STARTER_SLUG } from "@/content/guide/posts";
import { GuideList } from "./guide-list";

const title = "동화 가이드";
const description = "아이 사진으로 그림책을 만드는 순서부터 잠자리에서 읽어 주는 요령까지, KidStory를 쓰는 보호자를 위한 글을 모았어요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/guide" },
  openGraph: { title, description, url: "/guide" },
};

export default function GuidePage() {
  const posts = publishedPosts.map((post) => ({
    href: guidePath(post.slug),
    title: post.title,
    description: post.description,
    tags: post.tags,
    date: post.date ?? "",
    minutes: post.outline.minutes,
    image: post.image,
    starter: post.slug === STARTER_SLUG,
  }));

  return (
    <main id="main" className="site-container guide-index">
      <header className="guide-index-head">
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
      <GuideList posts={posts} />
    </main>
  );
}
