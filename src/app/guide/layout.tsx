import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "../landing.css";
import "./guide.css";

/** 동화 가이드(블로그). 헤더·색·버튼은 랜딩(`landing.css`)의 것을 쓰고, 글 읽기에 필요한 모양만 `guide.css` 에 둔다. */
export default function GuideLayout({ children }: { children: ReactNode }) {
  return (
    <div className="landing guide">
      <a className="skip-link" href="#main">본문으로 건너뛰기</a>
      <SiteHeader current="guide" />
      {children}
      <SiteFooter />
    </div>
  );
}
