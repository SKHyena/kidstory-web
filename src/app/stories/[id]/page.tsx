import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClassicReader } from "@/components/reader/classic-reader";
import { classicPath, getClassic, getClassics } from "@/lib/classics";

/** 명작을 고치거나 내리면 10분 안에 반영된다. */
export const revalidate = 600;

type Props = { params: Promise<{ id: string }> };

function parseId(value: string): number | null {
  return /^[1-9]\d*$/.test(value) ? Number(value) : null;
}

export async function generateStaticParams() {
  return (await getClassics()).map((classic) => ({ id: String(classic.id) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = parseId((await params).id);
  const story = id === null ? null : await getClassic(id);
  if (!story) return { title: "지금은 볼 수 없는 명작이에요", robots: { index: false, follow: true } };

  const title = `${story.title} — 무료로 읽는 명작 동화`;
  const description = [story.summary, story.origin, story.has_audio ? "그림과 낭독으로 바로 읽어 보세요." : "그림과 함께 바로 읽어 보세요."]
    .filter(Boolean)
    .join(" · ");
  const image = story.cover_image_url ?? story.thumbnail;
  return {
    title,
    description,
    alternates: { canonical: classicPath(story.id) },
    openGraph: {
      type: "article",
      title,
      description,
      url: classicPath(story.id),
      images: image ? [{ url: image, width: 1024, height: 1536, alt: `${story.title} 표지` }] : undefined,
    },
  };
}

export default async function ClassicStoryPage({ params }: Props) {
  const id = parseId((await params).id);
  const story = id === null ? null : await getClassic(id);
  if (!story || story.pages.length === 0) notFound();
  return <ClassicReader story={story} />;
}
