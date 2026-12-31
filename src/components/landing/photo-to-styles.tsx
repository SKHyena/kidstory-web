"use client";

import Image from "next/image";
import { Camera, ChevronRight, Sparkles } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import "./photo-to-styles.css";

/**
 * 사진 한 장이 그 자리에서 여러 그림체로 바뀌는 모습.
 *
 * 같은 구도로 오린 사진과 그림체별 캐릭터를 한 카드에 겹쳐 두고, 붓이 지나가듯 비스듬히 닦아 내며
 * 사진 → 그림체 → 사진 → 다음 그림체 순으로 넘긴다. 매번 사진으로 돌아오는 것은 "이 사진이 이렇게 바뀐다"를
 * 어느 순간에 봐도 알 수 있게 하려는 것이다. 아래 작은 그림을 누르면 그 그림체를 바로 볼 수 있다.
 *
 * 기기의 '동작 줄이기'가 켜져 있으면 닦아 내지 않는다. 카드를 사진 반·그림 반으로 나눠 세워 두고
 * 그림 쪽만 천천히 바꾼다.
 *
 * 아이는 메인 모델(AI 로 만든 가상 아이)인 도윤·하린이고, 그림은 앱에서 이 사진으로 만든 캐릭터 그대로다.
 * 그림체 이름은 앱의 그림체 고르기와 같다.
 */
const KIDS = [
  {
    key: "doyun",
    name: "도윤이",
    looks: [
      { key: "photo", name: "사진" },
      { key: "watercolor", name: "수채화" },
      { key: "minime", name: "미니미" },
      { key: "anime", name: "애니메이션" },
      { key: "webtoon", name: "웹툰" },
    ],
  },
  {
    key: "harin",
    name: "하린이",
    looks: [
      { key: "photo", name: "사진" },
      { key: "watercolor", name: "수채화" },
      { key: "minime", name: "미니미" },
      { key: "webtoon", name: "웹툰" },
    ],
  },
] as const;

type Kid = (typeof KIDS)[number];

/** 화면에 들어온 뒤 첫 그림체로 넘어가기까지. */
const FIRST_MS = 1500;
/** 사진으로 돌아와 머무는 시간과 그림체를 보여 주는 시간(둘 다 넘기는 시간 포함). */
const PHOTO_MS = 1900;
const STYLE_MS = 2700;
/** 동작 줄이기에서 그림체 하나를 보여 주는 시간. */
const STILL_MS = 2800;
/** 사람이 직접 고른 그림은 더 오래 둔다. */
const HELD_MS = 5200;
/** 두 아이가 동시에 바뀌지 않도록 두 번째 카드를 늦게 시작한다. */
const STAGGER_MS = 1300;

export function PhotoToStyles() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(false);

  // 화면에 보일 때만 움직인다.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setStill(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  return (
    <div className="photo-styles" ref={ref}>
      <span className="illustrated-sparkle photo-styles-star photo-styles-star-one" aria-hidden="true" />
      <span className="illustrated-sparkle photo-styles-star photo-styles-star-two" aria-hidden="true" />
      {KIDS.map((kid, index) => (
        <MorphCard key={kid.key} kid={kid} running={visible} still={still} delayMs={index * STAGGER_MS} />
      ))}
    </div>
  );
}

type MorphState = {
  /** 지금 보이는 것(0 은 사진). */
  current: number;
  /** 바로 전에 보이던 것: 넘어가는 동안 아래에 깔린다. */
  previous: number;
  /** 마지막으로 보여 준 그림체: 사진 다음에 무엇을 보여 줄지 정한다. */
  lastStyle: number;
  /** 넘어간 횟수: 0 이면 아직 처음 그대로다. */
  turn: number;
  /** 사람이 직접 골랐는지. */
  held: boolean;
};

function MorphCard({ kid, running, still, delayMs }: { kid: Kid; running: boolean; still: boolean; delayMs: number }) {
  const looks = kid.looks;
  const styleCount = looks.length - 1;
  const [state, setState] = useState<MorphState>({ current: 0, previous: 0, lastStyle: 0, turn: 0, held: false });
  // 반반으로 세워 둘 때 그림 쪽에 보이는 그림체.
  const shownStyle = state.current || state.lastStyle || 1;

  useEffect(() => {
    if (!running) return;
    const wait = state.held
      ? HELD_MS
      : still
        ? STILL_MS + (state.turn === 0 ? delayMs : 0)
        : state.turn === 0
          ? FIRST_MS + delayMs
          : state.current === 0
            ? PHOTO_MS
            : STYLE_MS;
    const timer = window.setTimeout(() => {
      setState((s) => {
        const shown = s.current || s.lastStyle || 1;
        if (still) {
          const next = (shown % styleCount) + 1;
          return { current: next, previous: shown, lastStyle: next, turn: s.turn + 1, held: false };
        }
        if (s.current !== 0) return { current: 0, previous: s.current, lastStyle: s.current, turn: s.turn + 1, held: false };
        const next = (s.lastStyle % styleCount) + 1;
        return { current: next, previous: 0, lastStyle: next, turn: s.turn + 1, held: false };
      });
    }, wait);
    return () => window.clearTimeout(timer);
  }, [running, still, state, styleCount, delayMs]);

  const pick = (index: number) =>
    setState((s) => {
      const showing = still ? s.current || s.lastStyle || 1 : s.current;
      // 이미 보이는 것을 누르면(반반일 때는 사진도 늘 보인다) 그대로 두고 더 오래 머문다.
      if (index === showing || (still && index === 0)) return { ...s, held: true };
      return { current: index, previous: showing, lastStyle: index === 0 ? s.lastStyle : index, turn: s.turn + 1, held: true };
    });

  const layerState = (index: number) => {
    if (still) {
      if (index === 0) return "shown";
      if (index === shownStyle) return state.turn === 0 ? "half" : "half-in";
      return index === state.previous ? "half-under" : "idle";
    }
    if (index === state.current) return state.turn === 0 ? "shown" : "in";
    return index === state.previous ? "under" : "idle";
  };
  const isOn = (index: number) => (still ? index === 0 || index === shownStyle : index === state.current);

  return (
    <figure className={`morph morph--${kid.key}`}>
      <div className="morph-card">
        {looks.map((look, index) => (
          <Image
            key={look.key}
            className="morph-layer"
            data-state={layerState(index)}
            src={`/images/landing/morph/${kid.key}-${look.key}.webp`}
            alt={index === 0 ? `${kid.name} 사진` : `${look.name} 그림체로 그린 ${kid.name}`}
            width={520}
            height={650}
            sizes="(max-width: 760px) 46vw, 270px"
          />
        ))}
        {still ? (
          <>
            {/* 사진과 그림이 만나는 선 */}
            <span className="morph-split" aria-hidden="true" />
            <span className="morph-split-mark" aria-hidden="true">
              <Sparkles size={15} />
            </span>
            <span className="morph-chip is-photo">
              <Camera size={13} aria-hidden="true" />
              사진
            </span>
            <span key={`chip-${shownStyle}`} className="morph-chip morph-chip--end">
              <Sparkles size={13} aria-hidden="true" />
              {looks[shownStyle].name}
            </span>
          </>
        ) : (
          <>
            {/* 닦아 내는 가장자리를 따라 지나가는 빛 */}
            {state.turn > 0 && <span key={`seam-${state.turn}`} className="morph-seam" aria-hidden="true" />}
            <span key={`chip-${state.current}`} className={`morph-chip${state.current === 0 ? " is-photo" : ""}`}>
              {state.current === 0 ? <Camera size={13} aria-hidden="true" /> : <Sparkles size={13} aria-hidden="true" />}
              {looks[state.current].name}
            </span>
          </>
        )}
      </div>
      <div className="morph-strip" role="group" aria-label={`${kid.name} 그림체 골라 보기`}>
        {looks.map((look, index) => (
          <Fragment key={look.key}>
            <button
              type="button"
              className={`morph-thumb${isOn(index) ? " is-on" : ""}`}
              aria-pressed={isOn(index)}
              aria-label={index === 0 ? "사진 보기" : `${look.name} 그림체 보기`}
              onClick={() => pick(index)}
            >
              <Image src={`/images/landing/morph/${kid.key}-${look.key}.webp`} alt="" width={104} height={130} sizes="44px" />
            </button>
            {index === 0 && <ChevronRight className="morph-arrow" size={14} aria-hidden="true" />}
          </Fragment>
        ))}
      </div>
    </figure>
  );
}
