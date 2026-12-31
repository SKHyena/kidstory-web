import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Headphones, Sparkles } from "lucide-react";
import { AppLink } from "@/components/app-link";
import { SiteFooter } from "@/components/site-footer";
import { classicPath, getClassics } from "@/lib/classics";
import "../landing.css";
import "./stories.css";

const title = "무료로 읽는 명작 동화";
const description =
  "빨간 모자, 아기 돼지 삼형제, 금도끼 은도끼까지. 오래 사랑받은 명작 동화를 그림과 낭독으로, 설치 없이 바로 읽어 보세요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/stories" },
  openGraph: { title, description, url: "/stories" },
};

/** 명작을 고치거나 내리면 10분 안에 반영된다. */
export const revalidate = 600;

const CATEGORY_LABEL = { world: "세계 명작", korean: "전래 동화" } as const;

/** 명작 동화 서재. 헤더·버튼·내려받기 구역은 랜딩(`landing.css`)의 것을 그대로 쓴다. */
export default async function StoriesPage() {
  const classics = await getClassics();
  return (
    <div className="landing stories">
      <a className="skip-link" href="#main">
        본문으로 건너뛰기
      </a>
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
            <Link href="/stories" aria-current="page">명작 동화</Link>
            <Link href="/#pricing">이용 요금</Link>
            <Link href="/guide">동화 가이드</Link>
          </div>
          <Link href="/#download" className="button nav-download">
            <span>앱 다운로드</span>
            <span className="nav-download-arrow"><ArrowRight size={15} aria-hidden="true" /></span>
          </Link>
        </nav>
      </header>

      <main id="main">
        <section className="site-container stories-library">
          <header className="stories-heading">
            <h1>
              <span className="eyebrow heading-kicker">{title}</span>
              오래 사랑받은 이야기를
              <br />
              그림과 낭독으로.
            </h1>
            <p>
              설치 없이 지금 바로 펼쳐 보세요.
              <br />
              책장을 넘기듯 옆으로 밀어 읽고, 낭독으로 들을 수도 있어요.
            </p>
          </header>

          {classics.length > 0 ? (
            <ul className="stories-shelf">
              {classics.map((classic) => (
                <li key={classic.id}>
                  <Link className="stories-book" href={classicPath(classic.id)}>
                    <span className="book-cover">
                      {classic.thumbnail && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={classic.thumbnail} alt={`${classic.title} 표지`} width={320} height={480} loading="lazy" />
                      )}
                      <span className="stories-badges">
                        <span>{classic.page_count}장</span>
                        {classic.has_audio && (
                          <span>
                            <Headphones size={12} aria-hidden="true" /> 낭독
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="stories-book-copy">
                      <span className="stories-book-kind">
                        {classic.category ? CATEGORY_LABEL[classic.category] : "명작 동화"}
                      </span>
                      <strong>{classic.title}</strong>
                      {classic.summary && <span className="stories-book-summary">{classic.summary}</span>}
                      {classic.origin && <span className="stories-book-origin">{classic.origin}</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="stories-empty">지금은 볼 수 있는 명작이 없어요. 잠시 후 다시 찾아 주세요.</p>
          )}
        </section>

        {/* 랜딩의 내려받기 구역과 같은 수채화 붓자국·그림 카드 위에, 맞춤 동화로 이어지는 안내를 둔다. */}
        <section className="download-section stories-next" aria-labelledby="stories-next-title">
          <div className="download-watercolor" aria-hidden="true" />
          <div className="site-container download-inner">
            <div>
              <span className="eyebrow">NEXT, A STORY ABOUT YOU</span>
              <h2 id="stories-next-title">
                이번엔 우리 아이가
                <br />
                주인공인 이야기.
              </h2>
              <p>사진 한 장으로, 세상에 하나뿐인 그림책을.</p>
              <AppLink className="button button-primary" content="classics_library">
                우리 아이 이야기 시작하기
                <ArrowRight size={18} aria-hidden="true" />
              </AppLink>
              <span className="download-note">명작 동화 무료 · 맞춤 동화 제작 인앱결제</span>
            </div>
            <div className="download-art">
              <Image
                src="/images/landing/download-cards.webp"
                alt="파스텔 붓자국을 따라 우리 아이의 캐릭터에서 동화 장면으로 이어지는 그림 카드"
                width={1440}
                height={864}
                sizes="(max-width: 760px) calc(100vw - 12px), (max-width: 1024px) 60vw, 760px"
              />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
