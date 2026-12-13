import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { guidePath, guidePosts } from "@/content/guide/posts";
import { FooterLegal } from "@/components/footer-legal";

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
  const post = findPost((await params).slug);
  const path = guidePath(post.slug);
  const { Content } = post;
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: `${SITE_URL}${path}`,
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
            <h1 id="guide-title">{post.titleLines[0]}<br /><em>{post.titleLines[1]}</em><br />{post.titleLines[2]}</h1>
            <p>{post.lead}</p>
            {post.date && <div className="guide-byline">{post.author} · <time dateTime={post.date}>{post.date.replaceAll("-", ".")}</time></div>}
            <a className="guide-button" href="#making-a-book">
              만드는 순서 보기 <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
          <figure className={post.source ? "guide-feature" : "guide-feature guide-feature--standalone"}>
            <div className="guide-feature-image">
              <Image src={post.image} alt={post.imageAlt} fill sizes="(max-width: 760px) 90vw, 610px" priority />
              <span className="guide-feature-label">{post.imageCaption}</span>
            </div>
            {post.source && (
              <div className="guide-photo">
                <div className="guide-photo-image">
                  <Image src={post.source.image} alt={post.source.alt} fill sizes="(max-width: 760px) 31vw, 155px" priority />
                </div>
                <span>{post.source.caption}</span>
              </div>
            )}
          </figure>
        </section>
        <Content />
      </article>
      <nav className="guide-shell guide-related" aria-label="다른 동화 가이드">
        {guidePosts.filter((entry) => entry.date && entry.slug !== post.slug).map((entry) => (
          <Link key={entry.slug} href={guidePath(entry.slug)}><span>{entry.title}</span><ArrowRight size={18} aria-hidden="true" /></Link>
        ))}
      </nav>
      <footer className="guide-shell guide-footer"><FooterLegal /></footer>
    </main>
  );
}
