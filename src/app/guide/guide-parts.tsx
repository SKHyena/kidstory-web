import type { ReactNode } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { AndroidDownload } from "@/components/landing/android-download";
import { AppStoreDownload } from "@/components/landing/app-store-download";
import { APP_STORE_URL } from "@/lib/app-links";
import { CREDIT_RATES } from "@/lib/pricing";
import { CopyStoryExample } from "./copy-story-example";

/*
 * 가이드 글(MDX) 안에서 쓰는 조각들. 글은 보통의 마크다운으로 쓰고, 아래 조각은 필요할 때만 끼운다.
 * 조각은 앞뒤에 빈 줄을 두고 한 줄을 통째로 차지하게 쓴다(그래야 문단 안에 끼어들지 않는다).
 */

/** 글 맨 앞의 요약 상자. 바쁜 보호자가 이것만 읽어도 준비물·비용·순서를 알 수 있게 쓴다. */
export function Summary({ items }: { items: readonly (readonly [term: string, text: string])[] }) {
  return (
    <div className="guide-summary">
      <p className="guide-summary-title">한눈에 보기</p>
      <dl>
        {items.map(([term, text]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** 본문 흐름에서 한 발 비켜난 도움말. */
export function Note({ title = "알아두기", children }: { title?: string; children: ReactNode }) {
  return (
    <div className="guide-note">
      <p className="guide-note-title">{title}</p>
      {children}
    </div>
  );
}

/** 앱에 그대로 붙여 넣어 볼 문장. 복사 버튼이 붙는다. */
export function Example({ label, text }: { label: string; text: string }) {
  return (
    <div className="guide-example">
      <p className="guide-example-label">{label}</p>
      <blockquote>{text}</blockquote>
      <CopyStoryExample text={text} />
    </div>
  );
}

/**
 * 낱말과 풀이 묶음. 기본은 한 칸씩 쌓인 카드(고치기 전·후 문장 비교에 쓰고, 마지막 칸을 강조하려면 `highlight`),
 * `rows` 를 주면 이름과 값을 한 줄씩 나란히 놓은 표 모양이 된다(입력 칸, 선택지, 계산 예시).
 */
export function Terms({ items, highlight = false, rows = false }: {
  items: readonly (readonly [term: string, text: string])[];
  highlight?: boolean;
  rows?: boolean;
}) {
  const className = rows ? "guide-rows" : highlight ? "guide-terms guide-terms--highlight" : "guide-terms";
  return (
    <dl className={className}>
      {items.map(([term, text]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

/** 휴대전화 화면 한 장. 실제 앱 화면이면 설명에 그렇게 적는다. */
export function Shot({ src, alt, caption, width = 720, height = 1561 }: {
  src: string;
  alt: string;
  caption: string;
  width?: number;
  height?: number;
}) {
  return (
    <figure className="guide-shot">
      <div className="guide-shot-frame">
        <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 760px) 70vw, 280px" />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** 화면 여러 장을 나란히. */
export function Shots({ children }: { children: ReactNode }) {
  return <div className="guide-shots">{children}</div>;
}

/** 본문 안의 그림 한 장(동화 삽화 등). */
export function Picture({ src, alt, caption, width = 1100, height = 1100 }: {
  src: string;
  alt: string;
  caption: string;
  width?: number;
  height?: number;
}) {
  return (
    <figure className="guide-picture">
      <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 760px) 90vw, 520px" />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

// 앱의 그림체 고르기(ArtStyle.all)와 같은 순서·이름. 그림은 앱에서 보여 주는 예시 장면이다.
const ART_STYLES = [
  ["watercolor", "수채화"],
  ["minime_3d", "미니미"],
  ["soft_3d", "3D"],
  ["anime", "애니메이션"],
  ["webtoon", "웹툰"],
] as const;

/** 앱에서 고를 수 있는 그림체 다섯 가지. */
export function ArtStyles() {
  return (
    <figure className="guide-styles">
      <ul>
        {ART_STYLES.map(([key, name]) => (
          <li key={key}>
            <Image src={`/images/landing/styles/${key}.webp`} alt={`${name} 그림체 예시`} width={1024} height={1536} sizes="(max-width: 760px) 18vw, 136px" />
            <span>{name}</span>
          </li>
        ))}
      </ul>
      <figcaption>같은 장면을 다섯 가지 그림체로 그린 예시예요.</figcaption>
    </figure>
  );
}

/** 아이의 한마디와 어른이 이어 건넬 말. */
export function Talk({ child, adult }: { child: string; adult: string }) {
  return (
    <div className="guide-talk">
      <p className="guide-talk-child"><span>아이</span>{child}</p>
      <p className="guide-talk-adult"><span>어른</span>{adult}</p>
    </div>
  );
}

/** 자주 묻는 질문 묶음. 안에 `Q` 를 넣는다. */
export function Faq({ children }: { children: ReactNode }) {
  return <div className="guide-faq">{children}</div>;
}

export function Q({ q, children }: { q: string; children: ReactNode }) {
  return (
    <details>
      <summary>
        {q}
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <div>{children}</div>
    </details>
  );
}

/** 쪽수별 크레딧. 숫자는 랜딩 요금 안내와 같은 곳(`lib/pricing`)에서 가져온다. */
export function StoryCosts() {
  return (
    <div className="guide-table">
      <table>
        <thead>
          <tr>
            <th scope="col">이야기 길이</th>
            <th scope="col">그림책<small>쪽당 {CREDIT_RATES.normal}</small></th>
            <th scope="col">낭독 그림책<small>쪽당 {CREDIT_RATES.premium}</small></th>
          </tr>
        </thead>
        <tbody>
          {[5, 6, 7, 8].map((pages) => (
            <tr key={pages}>
              <th scope="row">{pages}쪽{pages === 5 && <small>기본</small>}</th>
              <td>{pages * CREDIT_RATES.normal} 크레딧</td>
              <td>{pages * CREDIT_RATES.premium} 크레딧</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 스토어 버튼 두 개. 누르면 기존 스토어 클릭 측정이 그대로 남는다. */
export function StoreLinks() {
  return (
    <div className="store-links">
      {APP_STORE_URL && (
        <AppStoreDownload>
          <svg viewBox="0 0 24 24" width="21" height="24" fill="currentColor" aria-hidden="true">
            <path d="M17.1 12.4c0-2 1.6-3 1.7-3.1-1-1.5-2.6-1.7-3.1-1.7-1.3-.1-2.6.8-3.3.8-.7 0-1.8-.8-2.9-.8-1.5 0-2.9.9-3.7 2.2-1.6 2.7-.4 6.8 1.1 9 .7 1.1 1.6 2.2 2.7 2.2 1.1 0 1.5-.7 2.9-.7 1.3 0 1.7.7 2.9.7 1.2 0 2-1.1 2.7-2.1.8-1.2 1.2-2.4 1.2-2.5-.1 0-2.2-.9-2.2-4zM14.8 6.2c.6-.8 1.1-1.8 1-2.9-.9 0-2.1.6-2.7 1.3-.6.6-1.1 1.7-1 2.7 1 .1 2-.5 2.7-1.1z" />
          </svg>
          <span><small>iPhone · iPad</small>App Store</span>
        </AppStoreDownload>
      )}
      <AndroidDownload />
    </div>
  );
}
