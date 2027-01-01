"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import "./photo-to-styles.css";

/**
 * 사진 두 장이 그림체 카드 네 장으로 이어지는 그림. 마술사가 카드를 펼쳐 놓듯, 모든 카드를 하나의 완만한 호 위에
 * 같은 간격·같은 각도 차로 놓는다. 이름은 호를 따라 기울이지 않고 아래 한 줄에 똑바로 적는다.
 *
 * 아이는 메인 모델(AI 로 만든 가상 아이)인 도윤·하린이고, 그림은 앱에서 이 사진으로 만든 캐릭터 그대로다.
 * 그림체 이름은 앱의 그림체 고르기와 같다.
 */
const PHOTOS = ["doyun-photo", "harin-photo"];
const STYLES = [
  { file: "doyun-watercolor", name: "수채화" },
  { file: "harin-minime", name: "미니미" },
  { file: "doyun-anime", name: "애니메이션" },
  { file: "harin-webtoon", name: "웹툰" },
];
const FILES = [...PHOTOS, ...STYLES.map((style) => style.file)];

// 아래 숫자는 모두 카드 너비를 1 로 본 값이다.
/** 옆 카드까지의 거리: 카드끼리 20% 겹친다. */
const STEP = 0.8;
/** 사진과 그림 사이, 화살표가 들어가는 빈 자리. */
const GAP = 0.55;
/** 카드 너비만큼 옆으로 갈 때마다 더 기우는 각도. 이 값이 호의 굽은 정도를 정한다. */
const TILT = 3;
/** 카드 세로/가로. */
const RATIO = 1.25;

const OFFSETS = FILES.map((_, index) => index * STEP + (index >= PHOTOS.length ? 1 - STEP + GAP : 0));
const ROW = OFFSETS[OFFSETS.length - 1] + 1;
const RADIUS = 1 / ((TILT * Math.PI) / 180);
const CARDS = FILES.map((file, index) => {
  const center = OFFSETS[index] + 0.5;
  const angle = (center - ROW / 2) * TILT;
  // 호 위에 놓이도록, 가운데서 멀수록 조금 내려간다(카드 높이에 대한 비율).
  const drop = (RADIUS * (1 - Math.cos((angle * Math.PI) / 180))) / RATIO;
  return { file, offset: round(OFFSETS[index]), center: round(center), angle: round(angle), drop: round(drop * 100) };
});
const ARROW_AT = round(OFFSETS[PHOTOS.length] - GAP / 2);
const PHOTO_LABEL_AT = round((OFFSETS[0] + OFFSETS[PHOTOS.length - 1] + 1) / 2);

function round(value: number) {
  return Math.round(value * 100) / 100;
}

/** CSS 변수를 인라인 스타일로 넘긴다. */
function vars(values: Record<string, string | number>) {
  return values as CSSProperties;
}

export function PhotoToStyles() {
  const ref = useRef<HTMLDivElement>(null);
  // 화면 아래에 있을 때만 한 덱으로 모아 두었다가, 보이기 시작하면 한 번 펼친다.
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // 이미 보이는 자리에 있으면 모으지 않는다(눈앞에서 접혔다 펴지지 않게).
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    setClosed(true);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setClosed(false);
        io.disconnect();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      className="photo-fan"
      ref={ref}
      data-state={closed ? "closed" : undefined}
      role="img"
      aria-label="도윤이와 하린이의 사진 두 장이 수채화, 미니미, 애니메이션, 웹툰 그림체 캐릭터 카드로 펼쳐진 모습"
    >
      <div className="photo-fan-stage" style={vars({ "--row": round(ROW), "--ratio": RATIO })}>
        <div className="photo-fan-cards">
          {CARDS.map((card, index) => (
            <span
              key={card.file}
              className="photo-fan-card"
              style={vars({ "--o": card.offset, "--a": `${card.angle}deg`, "--y": `${card.drop}%`, "--n": index })}
            >
              <Image
                src={`/images/landing/photo-fan/${card.file}.webp`}
                alt=""
                width={520}
                height={650}
                sizes="(max-width: 760px) 17vw, 116px"
                loading="eager"
              />
            </span>
          ))}
          <svg className="photo-fan-arrow" viewBox="0 0 40 16" style={vars({ "--c": ARROW_AT })} aria-hidden="true">
            <path d="M2 8 H27" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="0.5 6.5" />
            <path d="M28 2.5 L35 8 L28 13.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="illustrated-sparkle photo-fan-star" style={vars({ "--c": ARROW_AT })} aria-hidden="true" />
        </div>
        <div className="photo-fan-labels" aria-hidden="true">
          <span style={vars({ "--c": PHOTO_LABEL_AT })}>사진</span>
          {STYLES.map((style, index) => (
            <span key={style.file} style={vars({ "--c": CARDS[PHOTOS.length + index].center })}>
              {style.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
