import type { ComponentProps } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { formatDate, guidePath, guidePosts, publishedPosts } from "@/content/guide/posts";
import { StoreLinks } from "../guide-parts";
import { GuideToc } from "../guide-toc";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

function findPost(slug: string) {
  const post = guidePosts.find((entry) => entry.slug === slug);
  if (!post) notFound();
  return post;
}

export function generateStaticParams() {
  return guidePosts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = findPost((await params).slug);
  const path = guidePath(post.slug);

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: path },
    robots: { index: Boolean(post.date), follow: Boolean(post.date) },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: path,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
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

// 본문의 사이트 안 링크는 화면을 새로 받지 않게 하고, 바깥 링크는 새 창으로 연다.
const proseComponents = {
  a: ({ href = "", children }: ComponentProps<"a">) =>
    href.startsWith("/") ? <Link href={href}>{children}</Link> : <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
};

export default async function GuideArticle({ params }: PageProps) {
  const post = findPost((await params).slug);
  const path = guidePath(post.slug);
  const { Content } = post;
  const { sections, minutes } = post.outline;
  const others = publishedPosts.filter((entry) => entry.slug !== post.slug);
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: `${SITE_URL}${path}`,
    headline: post.title,
    description: post.description,
    image: `${SITE_URL}${post.image}`,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: { "@type": "Organization", name: post.author, url: SITE_URL },
    inLanguage: "ko",
  };

  return (
    <main id="main" className="guide-post">
      <article className="site-container">
        <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify(article).replace(/</g, "\\u003c"),
        }} />
        <header className="guide-post-head">
          <div className="guide-post-crumbs">
            <Link href="/guide" className="guide-back"><ArrowLeft size={16} aria-hidden="true" />동화 가이드</Link>
            <ul className="guide-tags" aria-label="주제">
              {post.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          </div>
          <h1>{post.title}</h1>
          <p className="guide-post-desc">{post.description}</p>
          <div className="guide-byline">
            <Image src="/images/landing/app-icon.webp" alt="" width={40} height={40} />
            <strong>{post.author}</strong>
            <p>
              {post.date && <time dateTime={post.date}>{formatDate(post.date)}</time>}
              {post.updated && <span>{formatDate(post.updated)} 고침</span>}
              <span>읽는 데 {minutes}분</span>
            </p>
          </div>
        </header>

        <div className="guide-post-body">
          <div className="guide-post-main">
            <figure className="guide-cover">
              <div>
                <Image src={post.image} alt={post.imageAlt} fill sizes="(max-width: 1024px) 94vw, 760px" priority />
              </div>
              <figcaption>{post.imageCaption}</figcaption>
            </figure>

            {sections.length > 1 && (
              <details className="guide-toc-fold">
                <summary>이 글의 순서</summary>
                <ol>
                  {sections.map(({ id, text }) => <li key={id}><a href={`#${id}`}>{text}</a></li>)}
                </ol>
              </details>
            )}

            <div className="guide-prose">
              <Content components={proseComponents} />
            </div>

            <aside className="guide-app-card" aria-labelledby="guide-app-card-title">
              <Image src="/images/landing/app-icon.webp" alt="" width={56} height={56} />
              <div>
                <h2 id="guide-app-card-title">KidStory 앱에서 바로 해보세요</h2>
                <p>명작 동화 읽기와 첫 캐릭터 만들기는 무료예요. 맞춤 동화는 그림을 만들 때 크레딧을 써요.</p>
                <StoreLinks />
              </div>
            </aside>
          </div>

          <aside className="guide-side" aria-label="글 안내">
            {sections.length > 1 && <GuideToc sections={sections} />}
            <div className="guide-side-app">
              <Image src="/images/landing/app-icon.webp" alt="" width={44} height={44} />
              <strong>KidStory</strong>
              <p>우리 아이가 주인공인 동화. 명작 동화와 첫 캐릭터는 무료예요.</p>
              <StoreLinks text />
            </div>
          </aside>
        </div>
      </article>

      {others.length > 0 && (
        <nav className="site-container guide-more" aria-labelledby="guide-more-title">
          <h2 id="guide-more-title">다른 글 더 보기</h2>
          <ul>
            {others.map((entry) => (
              <li key={entry.slug}>
                <Link href={guidePath(entry.slug)}>
                  <span className="guide-more-media">
                    <Image src={entry.image} alt="" fill sizes="(max-width: 760px) 34vw, 220px" />
                  </span>
                  <span className="guide-more-copy">
                    <strong>{entry.title}</strong>
                    <span>{entry.description}</span>
                    {entry.date && <time dateTime={entry.date}>{formatDate(entry.date)}</time>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </main>
  );
}
