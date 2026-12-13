import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pictureBookGuide as post, pictureBookGuidePath } from "@/content/guide/posts";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ slug: post.slug }];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  if ((await params).slug !== post.slug) notFound();

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: pictureBookGuidePath },
    robots: { index: Boolean(post.date), follow: Boolean(post.date) },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: pictureBookGuidePath,
      publishedTime: post.date,
      images: [{ url: post.image, alt: post.imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [post.image],
    },
  };
}

export default async function GuideArticle({ params }: PageProps) {
  if ((await params).slug !== post.slug) notFound();
  const { Content } = post;
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: `${SITE_URL}${pictureBookGuidePath}`,
    headline: post.title,
    description: post.description,
    image: `${SITE_URL}${post.image}`,
    datePublished: post.date,
    author: { "@type": "Organization", name: post.author, url: SITE_URL },
    inLanguage: "ko",
  };

  return (
    <main>
      <article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify(article).replace(/</g, "\\u003c"),
        }} />
        <section className="guide-shell guide-lead" aria-labelledby="guide-title">
          <div className="guide-lead-copy">
            <h1 id="guide-title">아이 사진 한 장으로<br /><em>맞춤 그림책</em><br />만드는 법</h1>
            <p>캐릭터를 만들고 이야기의 방향을 정해 보세요. 원고가 나오면 제목과 페이지별 문장을 직접 고친 뒤, 마음에 드는 삽화와 낭독을 골라 첫 그림책을 완성할 수 있어요.</p>
            {post.date && <div className="guide-byline">{post.author} · <time dateTime={post.date}>{post.date.replaceAll("-", ".")}</time></div>}
            <a className="guide-button" href="#making-a-book">
              만드는 순서 보기 <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
          <figure className="guide-feature">
            <div className="guide-feature-image">
              <Image src={post.image} alt={post.imageAlt} fill sizes="(max-width: 760px) 90vw, 610px" priority />
              <span className="guide-feature-label">완성된 그림책의 한 장면</span>
            </div>
            <div className="guide-photo">
              <div className="guide-photo-image">
                <Image src="/images/landing/harin-photo-example-v3.webp" alt="보라색 티셔츠를 입은 AI 생성 인물 예시" fill sizes="(max-width: 760px) 31vw, 155px" priority />
              </div>
              <span>AI 생성 예시 사진</span>
            </div>
          </figure>
        </section>
        <Content />
      </article>
    </main>
  );
}
