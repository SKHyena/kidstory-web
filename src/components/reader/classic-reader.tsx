"use client";

/**
 * 명작 동화 읽기 화면. 앱의 읽기 화면(`StoryDetailPage`, 명작 모드)을 같은 구성·치수·동작으로 옮겼다.
 * 표지 1장 + 본문 + 다 읽은 화면 1장을 겹쳐 두고, 모서리를 들어 넘긴다.
 */
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Headphones,
  LibraryBig,
  Pause,
  Play,
  Pointer,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { type ClassicBeat, type ClassicPage, type ClassicStory, readingBeats } from "@/lib/classics";
import { AppLink } from "@/components/app-link";
import { trackClassic } from "@/lib/analytics";
import { ReaderController } from "./reader-controller";
import { clamp, computeTurn, paintTurn, polygonCss, reflectionCss } from "./turn-geometry";
import "./reader.css";

const LIST_PATH = "/stories";

interface SheetParts {
  root: HTMLDivElement;
  kept: HTMLDivElement;
  flap: HTMLDivElement;
  mirror: HTMLDivElement;
  canvas: HTMLCanvasElement;
}

export function ClassicReader({ story }: { story: ClassicStory }) {
  const controller = useMemo(
    () =>
      new ReaderController(story, {
        onComplete: () => trackClassic("classic_story_complete", story.id, story.title),
        onNarrationStart: () => trackClassic("classic_story_listen", story.id, story.title),
      }),
    [story],
  );
  const snapshot = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
  const { index, beat, playing, mounted, showCoach, showSwipeHint, scrubPage } = snapshot;
  const { pageCount, lastIndex, engine } = controller;

  const rootRef = useRef<HTMLDivElement>(null);
  const size = useRef({ w: 0, h: 0 });
  const sheets = useRef(new Map<number, SheetParts>());

  /** [i] 장을 지금 진행값대로 그린다: 남은 부분을 오려 내고, 뒤집힌 뒷면과 그림자를 얹는다. */
  const paint = useCallback(
    (i: number) => {
      const parts = sheets.current.get(i);
      if (!parts) return;
      const value = engine.values[i];
      const { w, h } = size.current;
      // 다 넘어간 장은 보이지 않게 둔다(그림은 그대로 받아 둔 채).
      parts.root.style.visibility = value >= 1 ? "hidden" : "";
      const turn = value > 0 && value < 1 && w > 0 ? computeTurn(w, h, value, engine.poses[i]) : null;
      if (!turn?.turning) {
        parts.kept.style.clipPath = "";
        parts.flap.style.display = "";
        parts.canvas.style.display = "";
        return;
      }
      parts.kept.style.clipPath = polygonCss(turn.kept);
      parts.flap.style.display = "block";
      parts.flap.style.clipPath = polygonCss(turn.flap);
      parts.mirror.style.transform = reflectionCss(turn);
      parts.canvas.style.display = "block";
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.round(w * ratio);
      const ch = Math.round(h * ratio);
      if (parts.canvas.width !== cw || parts.canvas.height !== ch) {
        parts.canvas.width = cw;
        parts.canvas.height = ch;
      }
      const ctx = parts.canvas.getContext("2d");
      if (ctx) paintTurn(ctx, turn, w, h, ratio);
    },
    [engine],
  );

  const register = useCallback(
    (i: number, root: HTMLDivElement | null) => {
      if (!root) {
        sheets.current.delete(i);
        return;
      }
      sheets.current.set(i, {
        root,
        kept: root.children[0] as HTMLDivElement,
        flap: root.children[1] as HTMLDivElement,
        mirror: root.children[1].firstElementChild as HTMLDivElement,
        canvas: root.children[2] as HTMLCanvasElement,
      });
      paint(i);
    },
    [paint],
  );

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const rect = root.getBoundingClientRect();
      size.current = { w: rect.width, h: rect.height };
      for (const i of sheets.current.keys()) paint(i);
    };
    measure();
    engine.onValue = paint;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => {
      observer.disconnect();
      engine.onValue = () => {};
    };
  }, [engine, paint]);

  // 문단 드래그 중: 현재 장의 글이 손가락 방향으로 최대 48px 밀리며 흐려진다.
  const beatText = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    controller.onBeatDrag = (travel, forward) => {
      const el = beatText.current;
      if (!el) return;
      el.style.transform = travel ? `translateX(${(forward ? -1 : 1) * clamp(travel * 0.35, 0, 48)}px)` : "";
      el.style.opacity = travel ? String(1 - clamp(travel / 400, 0, 0.5)) : "";
    };
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    controller.reduceMotion = motion.matches;
    controller.attach();
    trackClassic("classic_story_open", story.id, story.title);
    return () => controller.detach();
  }, [controller, story.id, story.title]);

  // ── 손가락·마우스 ─────────────────────────────────────────────
  // 가로로 끌면 장(또는 문단)을 넘기고, 움직임 없이 떼면 탭이다. 세로로 끈 손짓은 버린다.
  const gesture = useRef<{
    id: number;
    x: number;
    y: number;
    state: "possible" | "drag" | "ignored";
    slop: number;
    trail: { t: number; x: number }[];
  } | null>(null);

  const locate = (event: ReactPointerEvent) => {
    const rect = rootRef.current!.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || gesture.current) return;
    if ((event.target as Element).closest("[data-kr-control]")) return;
    const { x, y } = locate(event);
    gesture.current = {
      id: event.pointerId,
      x,
      y,
      state: "possible",
      slop: event.pointerType === "mouse" ? 3 : 14,
      trail: [{ t: event.timeStamp, x }],
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    const { x, y } = locate(event);
    if (current.state === "possible") {
      const dx = Math.abs(x - current.x);
      const dy = Math.abs(y - current.y);
      if (Math.max(dx, dy) <= current.slop) return;
      current.state = dx >= dy ? "drag" : "ignored";
      if (current.state === "drag") engine.beginDrag(current.x, current.y);
    }
    if (current.state !== "drag") return;
    current.trail.push({ t: event.timeStamp, x });
    if (current.trail.length > 6) current.trail.shift();
    engine.moveDrag(x, y, size.current.w, size.current.h);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    gesture.current = null;
    if (current.state === "drag") {
      const first = current.trail[0];
      const last = current.trail[current.trail.length - 1];
      const elapsed = last.t - first.t;
      // 멈췄다가 뗀 손은 튕긴 것으로 치지 않는다.
      const fresh = event.timeStamp - last.t < 80;
      engine.endDrag(fresh && elapsed > 0 ? ((last.x - first.x) / elapsed) * 1000 : 0);
    } else if (current.state === "possible") {
      const { x, y } = locate(event);
      engine.tap(x, y, size.current.w, size.current.h);
    }
  };

  const onPointerCancel = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    gesture.current = null;
    if (current.state === "drag") engine.endDrag(0);
  };

  // 키보드: ← → 는 화면 왼쪽·오른쪽을 누른 것과 같다.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const onControl = (event.target as Element | null)?.closest?.("a, button, [role=slider]");
      if (event.key === "ArrowRight" || event.key === "PageDown" || (event.key === " " && !onControl)) {
        event.preventDefault();
        controller.step(true);
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        controller.step(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [controller]);

  const onPrevBeat = useCallback(() => controller.beatButton(false), [controller]);
  const onNextBeat = useCallback(() => controller.beatButton(true), [controller]);
  const onListen = useCallback(() => void controller.playFromCover(), [controller]);
  const onRestart = useCallback(() => controller.restart(), [controller]);
  const onCta = useCallback(() => trackClassic("classic_story_cta_click", story.id, story.title), [story.id, story.title]);
  const setBeatText = useCallback((el: HTMLDivElement | null) => {
    beatText.current = el;
  }, []);

  const hasNarration = controller.narrationUrlAt(1, 0) !== null;
  const onBody = index >= 1 && index <= pageCount;

  const content = (i: number, mirror: boolean) => {
    if (i === 0) return <Cover story={story} mirror={mirror} hasNarration={hasNarration} onListen={onListen} />;
    if (i > pageCount) return <EndPage story={story} mirror={mirror} onRestart={onRestart} onCta={onCta} />;
    const current = i === index && !mirror;
    return (
      <StoryPage
        page={story.pages[i - 1]}
        label={`${story.title} ${i}장 그림`}
        beat={i === index ? beat : 0}
        current={current}
        mirror={mirror}
        onPrev={onPrevBeat}
        onNext={onNextBeat}
        textRef={current ? setBeatText : undefined}
      />
    );
  };

  return (
    <div
      ref={rootRef}
      className="kr-root"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      {mounted.map((i) => (
        <Sheet key={i} index={i} order={lastIndex + 1 - i} active={i === index} register={register}>
          {content(i, false)}
          {content(i, true)}
        </Sheet>
      ))}

      {/* 문단이 여러 개인 장을 처음 볼 때 한 번: 조작 안내 */}
      <div className="kr-coach" data-show={showCoach} aria-hidden={!showCoach}>
        <div>
          <Pointer size={22} aria-hidden="true" />
          <span>밀거나 톡 누르면 다음 문단으로 넘어가요</span>
        </div>
      </div>
      {/* 마지막 문단에서 눌렀을 때: 다음 장은 밀어서 넘긴다는 안내 */}
      <div className="kr-swipe-hint" data-show={showSwipeHint} aria-hidden={!showSwipeHint}>
        <div>
          밀어서 다음 장 <ChevronRight size={18} aria-hidden="true" />
        </div>
      </div>

      {onBody && (
        <div className="kr-top">
          <div className="kr-top-row">
            <Link className="kr-overlay-button" href={LIST_PATH} aria-label="뒤로" data-kr-control>
              <span><ArrowLeft size={20} aria-hidden="true" /></span>
            </Link>
            <span className="kr-top-space" />
            {controller.currentNarrationUrl && (
              <button
                type="button"
                className="kr-overlay-button"
                aria-label={playing ? "낭독 일시정지" : "낭독 듣기"}
                onClick={() => controller.toggleNarration()}
                data-kr-control
              >
                <span>{playing ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}</span>
              </button>
            )}
            <span className="kr-counter">{index} / {pageCount}</span>
          </div>
          <ScrubBar controller={controller} index={index} pageCount={pageCount} scrubPage={scrubPage} />
        </div>
      )}
    </div>
  );
}

/** 한 장. 남은 부분, 넘어갈 때만 보이는 뒤집힌 뒷면, 그림자·종이를 그리는 캔버스를 겹쳐 둔다. */
const Sheet = memo(function Sheet({
  index,
  order,
  active,
  register,
  children,
}: {
  index: number;
  order: number;
  active: boolean;
  register: (index: number, root: HTMLDivElement | null) => void;
  children: [React.ReactNode, React.ReactNode];
}) {
  const ref = useCallback((root: HTMLDivElement | null) => register(index, root), [index, register]);
  return (
    <div ref={ref} className="kr-sheet" style={{ zIndex: order }} inert={!active}>
      <div className="kr-kept">{children[0]}</div>
      <div className="kr-flap" aria-hidden="true" inert>
        <div className="kr-mirror">{children[1]}</div>
      </div>
      <canvas className="kr-fx" aria-hidden="true" />
    </div>
  );
});

// ── 표지: 종이 바탕 위 책 한 권 ───────────────────────────────────

function Cover({
  story,
  mirror,
  hasNarration,
  onListen,
}: {
  story: ClassicStory;
  mirror: boolean;
  hasNarration: boolean;
  onListen: () => void;
}) {
  const image = story.cover_image_url ?? story.pages[0]?.image_url ?? story.thumbnail;
  const Title = mirror ? "div" : "h1";
  return (
    <div className="kr-cover">
      <div className="kr-cover-top">
        <Link className="kr-icon-button" href={LIST_PATH} aria-label="뒤로" data-kr-control>
          <ArrowLeft size={24} aria-hidden="true" />
        </Link>
      </div>
      <div className="kr-grow" />
      <p className="kr-cover-label">명작 동화 · {story.pages.length}장</p>
      <div className="kr-cover-bookwrap">
        <div className="kr-book" role="img" aria-label={`${story.title} 표지`}>
          <span className="kr-book-leaf" />
          <span className="kr-book-leaf" />
          <span className="kr-book-leaf" />
          <span className="kr-book-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {image && <img src={image} alt="" draggable={false} fetchPriority="high" />}
          </span>
        </div>
      </div>
      <Title className="kr-cover-title">{story.title}</Title>
      <div className="kr-grow" />
      {hasNarration && (
        <div className="kr-cover-action">
          <button type="button" className="kr-button" onClick={onListen} data-kr-control>
            <Headphones size={20} aria-hidden="true" />
            낭독으로 듣기
          </button>
        </div>
      )}
      <p className="kr-cover-hint">
        <Pointer size={18} aria-hidden="true" />
        옆으로 넘겨 읽어요
      </p>
    </div>
  );
}

// ── 본문 한 장 ───────────────────────────────────────────────────

const StoryPage = memo(function StoryPage({
  page,
  label,
  beat,
  current,
  mirror,
  onPrev,
  onNext,
  textRef,
}: {
  page: ClassicPage;
  label: string;
  beat: number;
  current: boolean;
  mirror: boolean;
  onPrev: () => void;
  onNext: () => void;
  textRef?: (el: HTMLDivElement | null) => void;
}) {
  const beats = useMemo(() => readingBeats(page), [page]);
  const shown = clamp(beat, 0, beats.length - 1);
  const image = page.image_url;
  return (
    <div className={`kr-page${current ? " is-current" : ""}${image ? "" : " kr-page--plain"}`}>
      <span className="kr-leaf kr-leaf--left" />
      <span className="kr-leaf kr-leaf--right" />
      {image && <Backdrop src={image} />}
      {image && <span className="kr-page-tint" />}
      <div className="kr-picture">
        <div className="kr-frame">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt={mirror ? "" : label} draggable={false} />
          ) : (
            <BookOpen size={48} aria-hidden="true" />
          )}
        </div>
      </div>
      {image && <span className="kr-page-shade" />}
      <div className="kr-words">
        <div className="kr-words-inner">
          <BeatText beats={beats} beat={shown} onPrev={onPrev} onNext={onNext} textRef={textRef} />
        </div>
      </div>
      <span className="kr-gutter" />
    </div>
  );
});

/**
 * 그림 뒤 여백을 채우는 흐린 배경. 흐림 필터 대신 같은 그림을 아주 작게(폭 40px) 그려 늘린다.
 * 늘어나면서 자연스럽게 흐려지고, 장을 넘길 때마다 필터를 다시 계산하지 않아 가볍다.
 */
function Backdrop({ src }: { src: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const image = new Image();
    let alive = true;
    image.onload = () => {
      const canvas = ref.current;
      const ctx = canvas?.getContext("2d");
      if (!alive || !canvas || !ctx) return;
      canvas.height = Math.max(1, Math.round((canvas.width * image.naturalHeight) / image.naturalWidth));
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    };
    image.src = src;
    return () => {
      alive = false;
    };
  }, [src]);
  return <canvas ref={ref} className="kr-page-blur" width={40} height={60} aria-hidden="true" />;
}

/**
 * 현재 문단의 글. 문단이 여러 개인 장은 위 줄에 진행 점과 ‹ › 버튼을 둔다. 모든 문단을 겹쳐 두고
 * 현재 문단만 보이게 해, 글 자리 높이를 가장 긴 문단에 맞춘다(진행 점과 첫 줄 위치가 움직이지 않는다).
 */
function BeatText({
  beats,
  beat,
  onPrev,
  onNext,
  textRef,
}: {
  beats: ClassicBeat[];
  beat: number;
  onPrev: () => void;
  onNext: () => void;
  textRef?: (el: HTMLDivElement | null) => void;
}) {
  if (beats.length < 2) return <p className="kr-text">{beats[0]?.text}</p>;
  return (
    <>
      <div className="kr-beat-head">
        <div className="kr-dots" role="img" aria-label={`${beats.length}개 문단 중 ${beat + 1}번째`}>
          {beats.map((_, i) => (
            <span key={i} className={`kr-dot${i <= beat ? " is-read" : ""}${i === beat ? " is-on" : ""}`} />
          ))}
        </div>
        <span className="kr-top-space" />
        {beat > 0 && (
          <button type="button" className="kr-beat-button" aria-label="이전 문단" onClick={onPrev} data-kr-control>
            <span><ChevronLeft size={20} aria-hidden="true" /></span>
          </button>
        )}
        {beat < beats.length - 1 && (
          <button type="button" className="kr-beat-button" aria-label="다음 문단" onClick={onNext} data-kr-control>
            <span><ChevronRight size={20} aria-hidden="true" /></span>
          </button>
        )}
      </div>
      <div className="kr-beats" ref={textRef}>
        {beats.map((item, i) => (
          <p key={i} className={`kr-text${i === beat ? " is-on" : ""}`} aria-hidden={i !== beat}>
            {item.text}
          </p>
        ))}
      </div>
    </>
  );
}

// ── 다 읽은 화면 ─────────────────────────────────────────────────

function EndPage({
  story,
  mirror,
  onRestart,
  onCta,
}: {
  story: ClassicStory;
  mirror: boolean;
  onRestart: () => void;
  onCta: () => void;
}) {
  const Heading = mirror ? "div" : "h2";
  return (
    <div className="kr-end">
      <div className="kr-end-inner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="kr-end-art" src="/images/reader/story-the-end.webp" alt="" width={180} height={180} draggable={false} />
        <Heading className="kr-end-title">다 읽었어요!</Heading>
        <p className="kr-end-copy">
          「{story.title}」
          <br />
          이번엔 우리 아이가 주인공인 이야기를 만들어 볼까요?
        </p>
        <AppLink className="kr-button" content={`classic_${story.id}`} onClick={onCta}>
          <Sparkles size={20} aria-hidden="true" />
          우리 아이 이야기로 만들기
        </AppLink>
        <button type="button" className="kr-button kr-button--secondary" onClick={onRestart} data-kr-control>
          <RotateCcw size={20} aria-hidden="true" />
          처음부터 다시 읽기
        </button>
        <Link className="kr-button kr-button--quiet" href={LIST_PATH} data-kr-control>
          <LibraryBig size={20} aria-hidden="true" />
          목록으로
        </Link>
      </div>
    </div>
  );
}

// ── 진행바: 끌거나 눌러 원하는 장으로 간다 ───────────────────────

function ScrubBar({
  controller,
  index,
  pageCount,
  scrubPage,
}: {
  controller: ReaderController;
  index: number;
  pageCount: number;
  scrubPage: number | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const press = useRef<{ id: number; x: number; dragging: boolean; slop: number } | null>(null);
  const scrubbing = scrubPage !== null;
  const fill = clamp((scrubPage ?? index) / pageCount, 0, 1);

  // 막대는 왼쪽 4px 안쪽에서 시작한다.
  const pageAt = (clientX: number) => {
    const rect = ref.current!.getBoundingClientRect();
    return clamp(Math.round(((clientX - rect.left - 4) / (rect.width - 4)) * pageCount), 1, pageCount);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    press.current = {
      id: event.pointerId,
      x: event.clientX,
      dragging: false,
      slop: event.pointerType === "mouse" ? 3 : 10,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = press.current;
    if (!current || current.id !== event.pointerId) return;
    if (!current.dragging && Math.abs(event.clientX - current.x) <= current.slop) return;
    current.dragging = true;
    controller.setScrub(pageAt(event.clientX));
  };
  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = press.current;
    if (!current || current.id !== event.pointerId) return;
    press.current = null;
    controller.setScrub(null);
    controller.jumpTo(pageAt(event.clientX));
  };
  const onPointerCancel = () => {
    press.current = null;
    controller.setScrub(null);
  };
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowRight" || event.key === "ArrowUp" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowDown" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    event.stopPropagation();
    controller.jumpTo(index + step);
  };

  return (
    <div
      ref={ref}
      className={`kr-scrub${scrubbing ? " is-scrubbing" : ""}`}
      style={{ "--kr-fill": fill } as React.CSSProperties}
      role="slider"
      tabIndex={0}
      aria-label="장 이동"
      aria-valuemin={1}
      aria-valuemax={pageCount}
      aria-valuenow={index}
      aria-valuetext={`${index} / ${pageCount}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onKeyDown={onKeyDown}
      data-kr-control
    >
      <span className="kr-scrub-track"><span className="kr-scrub-fill" /></span>
      {/* 손잡이: 끌 수 있다는 신호. 끄는 동안 커진다. */}
      <span className="kr-scrub-knob" />
      {scrubbing && <span className="kr-scrub-bubble">{scrubPage} / {pageCount}</span>}
    </div>
  );
}
