import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import "./site-header.css";

/**
 * 랜딩과 같은 떠 있는 헤더. 랜딩 밖의 화면(명작 동화, 동화 가이드)에서 쓴다.
 * 모양은 `landing.css` 의 것을 그대로 쓰므로 `.landing` 안에 두어야 한다.
 */
export function SiteHeader({ current }: { current?: "stories" | "guide" }) {
  return (
    <header className="site-header">
      <nav className="site-container nav-inner" aria-label="주 메뉴">
        <Link href="/" className="wordmark nav-brand" aria-label="KidStory 홈">
          <span className="nav-icon-wrap">
            <Image src="/images/landing/app-icon.webp" alt="" width={44} height={44} className="nav-app-icon" />
            <Sparkles className="nav-logo-sparkle" size={15} aria-hidden="true" />
          </span>
          <span className="nav-brand-copy">
            <span>KidStory</span>
            <small>우리 아이가 주인공인 동화</small>
          </span>
        </Link>
        <div className="nav-links">
          <Link href="/#features">KidStory 소개</Link>
          <Link href="/stories" aria-current={current === "stories" ? "page" : undefined}>명작 동화</Link>
          <Link href="/#pricing">이용 요금</Link>
          <Link href="/guide" aria-current={current === "guide" ? "page" : undefined}>동화 가이드</Link>
        </div>
        <Link href="/#download" className="button nav-download">
          <span>앱 다운로드</span>
          <span className="nav-download-arrow"><ArrowRight size={15} aria-hidden="true" /></span>
        </Link>
      </nav>
    </header>
  );
}
