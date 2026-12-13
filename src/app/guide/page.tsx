import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { guidePath, guidePosts } from "@/content/guide/posts";
import { FooterLegal } from "@/components/footer-legal";

const title = "동화 만들기 가이드";
const description = "사진으로 우리 아이 캐릭터를 만들고, 생활 습관과 좋아하는 친구를 이야기에 담아 보세요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/guide" },
  openGraph: { title, description, url: "/guide" },
};

export default function GuidePage() {
  return (
    <>
      <main className="guide-shell guide-index">
        <header className="guide-section-heading">
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
        <ul className="guide-index-list">
          {guidePosts.filter((post) => post.date).map((post) => (
            <li key={post.slug}>
              <Link href={guidePath(post.slug)} className="guide-index-card">
                <div className="guide-index-media">
                  <Image src={post.image} alt="" fill sizes="(max-width: 760px) 90vw, 380px" />
                </div>
                <div className="guide-index-copy">
                  <h2>{post.title}</h2>
                  <p>{post.description}</p>
                  <span><time dateTime={post.date}>{post.date?.replaceAll("-", ".")}</time><ArrowRight size={18} aria-hidden="true" /></span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <footer className="guide-shell guide-footer"><FooterLegal /></footer>
    </>
  );
}
