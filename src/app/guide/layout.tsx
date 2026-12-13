import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import "./guide.css";

export default function GuideLayout({ children }: { children: ReactNode }) {
  return (
    <div className="guide">
      <header className="guide-top">
        <nav className="guide-shell guide-nav" aria-label="가이드 메뉴">
          <Link className="guide-brand" href="/" aria-label="KidStory 홈">
            <Image src="/images/landing/app-icon.webp" alt="" width={38} height={38} />
            KidStory
          </Link>
          <a className="guide-nav-steps" href="#making-a-book">만드는 순서</a>
          <a className="guide-nav-steps" href="#first-book-cost">필요한 크레딧</a>
          <a className="guide-button guide-button--small" href="#story-download">
            앱 다운로드 <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </nav>
      </header>
      {children}
    </div>
  );
}
