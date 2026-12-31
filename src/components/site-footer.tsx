import Link from "next/link";
import { SUPPORT_MAILTO } from "@/lib/app-links";
import { FooterLegal } from "@/components/footer-legal";
import "./site-footer.css";

export function SiteFooter() {
  return (
    <footer className="site-footer site-container">
      <div className="footer-top">
        <div>
          <Link className="site-footer-wordmark" href="/" aria-label="KidStory 홈">
            KidStory<span className="brand-star" aria-hidden="true">✧</span>
          </Link>
          <p>아이의 오늘이, 오래 간직할 이야기가 되도록.</p>
        </div>
        <nav className="footer-links" aria-label="하단 메뉴">
          <Link href="/stories">명작 동화</Link>
          <Link href="/guide">동화 가이드</Link>
          <Link href="/privacy">개인정보처리방침</Link>
          <Link href="/terms">이용약관</Link>
          <Link href="/account-deletion">계정 및 데이터 삭제</Link>
          <a href={SUPPORT_MAILTO}>문의하기</a>
        </nav>
      </div>
      <div className="footer-bottom">
        <FooterLegal />
        <span>Made with a little imagination.</span>
      </div>
    </footer>
  );
}
