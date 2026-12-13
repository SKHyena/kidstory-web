import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import "./guide.css";
import { SiteFooter } from "@/components/site-footer";

export default function GuideLayout({ children }: { children: ReactNode }) {
  return (
    <div className="guide">
      <header className="guide-top">
        <nav className="guide-shell guide-nav" aria-label="가이드 메뉴">
          <Link className="guide-brand" href="/" aria-label="KidStory 홈">
            <Image src="/images/landing/app-icon.webp" alt="" width={38} height={38} />
            KidStory
          </Link>
          <Link className="guide-nav-steps" href="/guide">가이드 목록</Link>
          <Link className="guide-button guide-button--small" href="/#download">
            앱 다운로드 <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </nav>
      </header>
      {children}
      <SiteFooter />
    </div>
  );
}
