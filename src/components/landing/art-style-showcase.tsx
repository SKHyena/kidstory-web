"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

// 앱의 그림체 고르기(ArtStyle.all)와 같은 순서·이름. 이미지는 앱의 *_scene 장면과 같다.
const STYLES = [
  { key: "watercolor", name: "수채화", note: "번지는 물감처럼 포근하게" },
  { key: "minime_3d", name: "미니미", note: "동글동글 귀여운 꼬마 인형처럼" },
  { key: "soft_3d", name: "3D", note: "애니메이션 영화 속 주인공처럼" },
  { key: "anime", name: "애니메이션", note: "TV 만화 속 한 장면처럼" },
  { key: "webtoon", name: "웹툰", note: "선명한 선의 웹툰 주인공처럼" },
] as const;

const AUTO_MS = 3200;

export function ArtStyleShowcase() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  // 화면에 보일 때만, 손대기 전까지만 자동으로 넘긴다. 움직임 줄이기 설정이면 넘기지 않는다.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % STYLES.length), AUTO_MS);
    return () => window.clearInterval(id);
  }, [paused, visible]);

  function choose(index: number) {
    setPaused(true);
    setActive(index);
  }

  const current = STYLES[active];

  return (
    <div className="style-showcase">
      <div className="style-stage" ref={stageRef}>
        <span className="illustrated-sparkle style-sparkle style-sparkle-one" aria-hidden="true" />
        <span className="illustrated-sparkle style-sparkle style-sparkle-two" aria-hidden="true" />
        <div className="style-book book-cover">
          {STYLES.map((style, index) => (
            <Image
              key={style.key}
              src={`/images/landing/styles/${style.key}.webp`}
              alt={index === active ? `${style.name} 그림체로 그린, 강아지와 연을 날리는 아이` : ""}
              aria-hidden={index !== active}
              width={1024}
              height={1536}
              sizes="(max-width: 760px) 70vw, 340px"
              className={index === active ? "is-active" : undefined}
            />
          ))}
          <span className="style-book-label">{current.name}</span>
        </div>
        <span className="style-stage-note" aria-live="polite">
          {current.note}
        </span>
      </div>
      <div className="style-picker" role="group" aria-label="그림체 고르기">
        {STYLES.map((style, index) => (
          <button
            key={style.key}
            type="button"
            className="style-chip"
            aria-pressed={index === active}
            onClick={() => choose(index)}
          >
            <span className="style-chip-thumb">
              <Image
                src={`/images/landing/styles/${style.key}.webp`}
                alt=""
                width={1024}
                height={1536}
                sizes="56px"
              />
            </span>
            <span>{style.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
