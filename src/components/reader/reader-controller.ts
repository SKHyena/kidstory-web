/**
 * 읽기 화면의 동작. 앱 `StoryDetailPage`(명작 모드)의 상태 로직을 그대로 옮겼다.
 *
 * 장 번호는 0 = 표지, 1..N = 본문, N+1 = 다 읽은 화면이다. 그림 한 장 위에서 문단을 하나씩 보여 주고,
 * 낭독은 문단 단위로 이어 읽으며 장 끝에서 스스로 넘긴다(앱 docs/spec.md 10-2절).
 */
import { type ClassicBeat, type ClassicStory, readingBeats } from "@/lib/classics";
import { TurnEngine } from "./turn-engine";

/** 넘김 시간. 기본보다 살짝 길게 해서 넘기는 무게감을 준다. */
const TURN_MS = 650;
/** 낭독이 끝난 뒤 장을 넘기기 전 쉬는 시간. 마지막 말이 넘김에 묻히지 않게 한다. */
const PAUSE_BEFORE_AUTO_TURN_MS = 600;
/** 같은 장에서 다음 문단 낭독으로 넘어가기 전 쉬는 시간. */
const PAUSE_BETWEEN_BEATS_MS = 450;
/** 드래그는 화면 너비의 50% 이상 끌었을 때만 넘긴다(진행값 1 = 너비 2배). */
const SWIPE_THRESHOLD = 0.25;
/** 문단이 여러 개인 장을 처음 볼 때 한 번만 띄우는 조작 안내(앱과 같은 키). */
const COACH_SEEN_KEY = "reader_beat_coach_seen";

export interface ReaderSnapshot {
  /** 0 = 표지, 1..N = 본문, N+1 = 다 읽은 화면. */
  index: number;
  /** 현재 장에서 보여 주는 문단(0부터). 장이 바뀌면 0으로 돌아간다. */
  beat: number;
  /** 재생 버튼이 '일시정지' 모양인 동안 true. 장 사이 자동 넘김 중에도 유지된다. */
  playing: boolean;
  showCoach: boolean;
  showSwipeHint: boolean;
  /** 진행바를 끄는 동안 가리키는 장(1부터). null 이면 끌고 있지 않다. */
  scrubPage: number | null;
  /** 화면에 올려 둘 장. */
  mounted: readonly number[];
}

export interface ReaderEvents {
  /** 다 읽은 화면에 처음 닿았을 때 한 번. */
  onComplete?: () => void;
  /** 낭독을 처음 시작했을 때 한 번. */
  onNarrationStart?: () => void;
}

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export class ReaderController {
  readonly pageCount: number;
  /** 다 읽은 화면의 장 번호. */
  readonly lastIndex: number;
  readonly engine: TurnEngine;
  /** 움직임 줄이기 설정. 켜져 있으면 모서리를 들어 보이는 안내를 생략한다. */
  reduceMotion = false;
  /** 문단 드래그 중 글을 밀어 보일 때 불린다(이동 거리, 방향). */
  onBeatDrag: (travel: number, forward: boolean) => void = () => {};

  private readonly beats: ClassicBeat[][];
  private snapshot: ReaderSnapshot;
  private readonly listeners = new Set<() => void>();

  private audio: HTMLAudioElement | null = null;
  private audioUrlLoaded: string | null = null;
  // 일시정지·손으로 넘김·다시 읽기마다 올려, 기다리던 자동 넘김을 무효로 만든다.
  private narrationSession = 0;
  private wakeLock: { release(): Promise<void> } | null = null;
  private attached = false;

  private beatDragForward = true;
  private swipeHintTimer: ReturnType<typeof setTimeout> | undefined;
  private coachTimer: ReturnType<typeof setTimeout> | undefined;
  private coverPeekTimer: ReturnType<typeof setTimeout> | undefined;
  private coverPeeked = false;
  private completeLogged = false;
  private narrationLogged = false;

  constructor(story: ClassicStory, private readonly events: ReaderEvents = {}) {
    this.beats = story.pages.map(readingBeats);
    this.pageCount = story.pages.length;
    this.lastIndex = this.pageCount + 1;
    this.engine = new TurnEngine(this.pageCount + 2, TURN_MS, SWIPE_THRESHOLD, {
      onTap: (forward) => this.onTurn(forward),
      onSwipe: (forward) => this.onTurn(forward),
      onTapIntercept: (forward) => this.interceptTap(forward),
      onSwipeIntercept: (forward) => this.interceptSwipe(forward),
      onInterceptedSwipeUpdate: (travel) => this.onBeatDrag(Math.max(0, travel), this.beatDragForward),
      onInterceptedSwipeEnd: (travel, velocity, width) => this.onBeatSwipeEnd(travel, velocity, width),
    });
    this.engine.onStructure = () => this.syncMounted();
    this.snapshot = {
      index: 0,
      beat: 0,
      playing: false,
      showCoach: false,
      showSwipeHint: false,
      scrubPage: null,
      mounted: this.engine.visiblePages(),
    };
  }

  // ── 화면과 잇기 ─────────────────────────────────────────────

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  readonly getSnapshot = () => this.snapshot;

  private set(patch: Partial<ReaderSnapshot>) {
    const next = { ...this.snapshot, ...patch };
    const keys = Object.keys(patch) as (keyof ReaderSnapshot)[];
    if (keys.every((key) => next[key] === this.snapshot[key])) return;
    this.snapshot = next;
    for (const listener of this.listeners) listener();
  }

  private syncMounted() {
    const mounted = this.engine.visiblePages();
    if (mounted.join() !== this.snapshot.mounted.join()) this.set({ mounted });
  }

  /** 화면이 붙은 뒤 부른다. 오디오와 표지 안내를 준비한다. */
  attach() {
    this.attached = true;
    const audio = new Audio();
    audio.preload = "auto";
    audio.addEventListener("ended", this.onAudioEnded);
    this.audio = audio;
    document.addEventListener("visibilitychange", this.onVisibility);
    this.peekCoverOnce();
  }

  detach() {
    this.attached = false;
    this.narrationSession++;
    clearTimeout(this.swipeHintTimer);
    clearTimeout(this.coachTimer);
    clearTimeout(this.coverPeekTimer);
    this.coverPeeked = false;
    document.removeEventListener("visibilitychange", this.onVisibility);
    const audio = this.audio;
    if (audio) {
      audio.removeEventListener("ended", this.onAudioEnded);
      audio.pause();
      audio.removeAttribute("src");
      this.audio = null;
    }
    this.audioUrlLoaded = null;
    this.keepScreenOn(false);
    this.set({ playing: false });
  }

  // ── 문단·낭독 주소 ──────────────────────────────────────────

  /** 장 번호(0 = 표지, 1..N = 본문, N+1 = 완료)에 해당하는 문단. 본문이 아니면 빈 목록. */
  beatsAt(index: number): ClassicBeat[] {
    return index < 1 || index > this.pageCount ? [] : this.beats[index - 1];
  }

  /** 해당 장·문단의 낭독. 없으면 null. */
  narrationUrlAt(index: number, beat: number): string | null {
    return this.beatsAt(index)[beat]?.audio_url || null;
  }

  /** 지금 보는 문단의 낭독. */
  get currentNarrationUrl(): string | null {
    return this.narrationUrlAt(this.snapshot.index, this.snapshot.beat);
  }

  // ── 낭독 ────────────────────────────────────────────────────

  private isCurrentSession(session: number) {
    return this.attached && session === this.narrationSession;
  }

  toggleNarration() {
    const url = this.currentNarrationUrl;
    if (!url) return;
    if (this.snapshot.playing) {
      this.narrationSession++;
      this.setPlaying(false);
      this.audio?.pause();
      return;
    }
    void this.startNarration(url);
  }

  private async startNarration(url: string) {
    const audio = this.audio;
    if (!audio) return;
    const session = ++this.narrationSession;
    this.setPlaying(true);
    if (!this.narrationLogged) {
      this.narrationLogged = true;
      this.events.onNarrationStart?.();
    }
    try {
      audio.muted = false;
      if (this.audioUrlLoaded !== url) {
        this.audioUrlLoaded = url;
        audio.src = url;
      }
      await audio.play();
    } catch {
      // 다른 문단으로 옮기며 끊긴 재생은 새 세션이 이어 간다. 그 밖의 실패는 멈춘다.
      if (this.isCurrentSession(session)) this.stopNarration();
    }
  }

  private readonly onAudioEnded = () => {
    void this.continueToNext();
  };

  /**
   * 한 문단 낭독이 끝나면 같은 장의 다음 문단을, 장의 마지막 문단이면 다음 장을 이어서 읽는다.
   * 낭독이 없는 문단이나 다 읽은 화면에 닿으면 거기서 멈춘다.
   */
  private async continueToNext() {
    if (!this.snapshot.playing) return;
    const session = this.narrationSession;
    const { index, beat } = this.snapshot;

    if (beat < this.beatsAt(index).length - 1) {
      await delay(PAUSE_BETWEEN_BEATS_MS);
      if (!this.isCurrentSession(session)) return;
      this.set({ beat: beat + 1 });
      const url = this.narrationUrlAt(index, beat + 1);
      if (url) await this.startNarration(url);
      else this.stopNarration();
      return;
    }

    await delay(PAUSE_BEFORE_AUTO_TURN_MS);
    if (!this.isCurrentSession(session)) return;
    if (index > this.pageCount) {
      this.stopNarration();
      return;
    }
    // 코드로 넘기면 탭·드래그 콜백이 불리지 않으므로 장 번호를 직접 맞춘다.
    this.engine.nextPage();
    this.setIndex(index + 1);

    await delay(TURN_MS);
    if (!this.isCurrentSession(session)) return;
    const url = this.narrationUrlAt(index + 1, 0);
    if (url) await this.startNarration(url);
    else this.stopNarration();
  }

  /** 표지의 '낭독으로 듣기': 1장으로 넘긴 뒤 첫 문단부터 낭독을 시작한다(이후 자동 넘김). */
  async playFromCover() {
    const url = this.narrationUrlAt(1, 0);
    if (!url || this.snapshot.index !== 0) return;
    // 브라우저(특히 iOS)는 사용자의 탭 안에서 시작한 재생만 허락한다. 장이 넘어가는 동안 소리 없이
    // 먼저 틀어 두고, 넘김이 끝나면 처음으로 되감아 소리를 켠다. 뒤이은 자동 재생도 이걸로 풀린다.
    const audio = this.audio;
    if (audio) {
      audio.muted = true;
      audio.src = url;
      this.audioUrlLoaded = url;
      void audio.play().catch(() => {});
    }
    this.engine.nextPage();
    this.setIndex(1);
    const session = ++this.narrationSession;
    await delay(TURN_MS);
    if (!this.isCurrentSession(session)) return;
    if (audio) audio.currentTime = 0;
    await this.startNarration(url);
  }

  private setPlaying(playing: boolean) {
    this.keepScreenOn(playing);
    this.set({ playing });
  }

  private stopNarration() {
    this.narrationSession++;
    this.audioUrlLoaded = null;
    this.audio?.pause();
    this.setPlaying(false);
  }

  // 자동 넘김 중에는 화면을 건드리지 않으므로, 낭독하는 동안 화면이 꺼지지 않게 한다.
  private keepScreenOn(enable: boolean) {
    if (!enable) {
      void this.wakeLock?.release().catch(() => {});
      this.wakeLock = null;
      return;
    }
    if (this.wakeLock || typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
    navigator.wakeLock
      .request("screen")
      .then((lock) => {
        if (this.snapshot.playing && this.attached) this.wakeLock = lock;
        else void lock.release().catch(() => {});
      })
      .catch(() => {});
  }

  // 다른 탭에 다녀오면 브라우저가 화면 켜짐 유지를 풀어 버린다.
  private readonly onVisibility = () => {
    if (document.visibilityState === "visible" && this.snapshot.playing) {
      this.wakeLock = null;
      this.keepScreenOn(true);
    }
  };

  // ── 문단 넘김 ───────────────────────────────────────────────

  /**
   * 화면 탭이 장을 넘기기 전에 불린다. 문단이 여러 개인 장에서는 탭이 문단만 넘기고 장은 드래그로만
   * 넘긴다. 마지막 문단에서 앞으로 탭하면 모서리를 살짝 들어 드래그를 안내한다.
   */
  private interceptTap(forward: boolean): boolean {
    const { index, beat } = this.snapshot;
    const beats = this.beatsAt(index);
    if (beats.length < 2) return false;
    const target = beat + (forward ? 1 : -1);
    if (target >= beats.length) {
      this.hintSwipe();
      return true;
    }
    if (target >= 0) this.moveBeat(target);
    return true;
  }

  /** 같은 장의 [target] 문단으로 옮긴다. 낭독 중이었다면 그 문단부터 이어 읽는다. */
  private moveBeat(target: number) {
    this.dismissCoach();
    const wasPlaying = this.snapshot.playing;
    this.set({ beat: target });
    const url = this.narrationUrlAt(this.snapshot.index, target);
    if (wasPlaying && url) {
      this.audioUrlLoaded = null;
      void this.startNarration(url);
    } else {
      this.stopNarration();
    }
  }

  /** 문단 옆 ‹ › 버튼: 같은 장의 이전·다음 문단으로 옮긴다(장은 넘기지 않는다). */
  beatButton(forward: boolean) {
    const target = this.snapshot.beat + (forward ? 1 : -1);
    if (target >= 0 && target < this.beatsAt(this.snapshot.index).length) this.moveBeat(target);
  }

  // 문단 드래그: 같은 장에 남은 문단이 있으면 종이를 들지 않고 글만 손가락을 따라 밀다가
  // 너비 20% 이상(또는 650px/s 이상 튕기기)이면 문단을 넘긴다. 마지막·첫 문단에서는 장을 넘긴다.
  private interceptSwipe(forward: boolean): boolean {
    const { index, beat } = this.snapshot;
    const beats = this.beatsAt(index);
    const target = beat + (forward ? 1 : -1);
    if (beats.length < 2 || target < 0 || target >= beats.length) return false;
    this.beatDragForward = forward;
    return true;
  }

  private onBeatSwipeEnd(travel: number, velocity: number, width: number) {
    this.onBeatDrag(0, this.beatDragForward);
    if (travel >= width * 0.2 || velocity >= 650) this.beatButton(this.beatDragForward);
  }

  private maybeShowCoach() {
    if (this.snapshot.playing || this.beatsAt(this.snapshot.index).length < 2) return;
    try {
      if (localStorage.getItem(COACH_SEEN_KEY)) return;
      localStorage.setItem(COACH_SEEN_KEY, "1");
    } catch {
      return; // 저장소를 못 쓰는 환경에서는 띄우지 않는다.
    }
    this.set({ showCoach: true });
    this.coachTimer = setTimeout(() => this.dismissCoach(), 3200);
  }

  private dismissCoach() {
    clearTimeout(this.coachTimer);
    this.set({ showCoach: false });
  }

  private hintSwipe() {
    if (!this.reduceMotion) void this.engine.peekNextPage();
    clearTimeout(this.swipeHintTimer);
    this.set({ showSwipeHint: true });
    this.swipeHintTimer = setTimeout(() => this.set({ showSwipeHint: false }), 1800);
  }

  // ── 장 넘김 ─────────────────────────────────────────────────

  private setIndex(index: number, patch: Partial<ReaderSnapshot> = {}) {
    this.set({ index, beat: 0, ...patch });
    if (index >= this.lastIndex && !this.completeLogged) {
      this.completeLogged = true;
      this.events.onComplete?.();
    }
  }

  /** 탭·드래그로 장이 넘어간 뒤. 장이 바뀌면 이전 장 낭독을 멈춘다. */
  private onTurn(forward: boolean) {
    clearTimeout(this.coverPeekTimer);
    const { index } = this.snapshot;
    const next = forward ? Math.min(index + 1, this.lastIndex) : Math.max(index - 1, 0);
    this.setIndex(next, { showSwipeHint: false });
    this.dismissCoach();
    this.stopNarration();
    this.maybeShowCoach();
  }

  /** 키보드 ← → 로 넘기기. 화면 왼쪽·오른쪽 절반을 탭한 것과 같다. */
  step(forward: boolean) {
    if (this.interceptTap(forward)) return;
    if (forward) this.engine.nextPage();
    else this.engine.previousPageTurn();
    this.onTurn(forward);
  }

  setScrub(page: number | null) {
    this.set({ scrubPage: page });
  }

  /** 진행바로 [target] 장에 바로 간다. 넘김 효과는 한 번만, 문단은 처음부터, 낭독은 멈춘다. */
  jumpTo(target: number) {
    const page = Math.min(this.pageCount, Math.max(1, target));
    if (page === this.snapshot.index) return;
    clearTimeout(this.coverPeekTimer);
    this.engine.jumpTo(page);
    this.setIndex(page, { showSwipeHint: false });
    this.dismissCoach();
    this.stopNarration();
    this.maybeShowCoach();
  }

  /** 처음부터 다시 읽기: 넘김 없이 표지로 돌아간다. */
  restart() {
    this.stopNarration();
    this.engine.reset();
    this.setIndex(0, { showSwipeHint: false });
  }

  // 표지가 처음 보일 때 한 번, 오른쪽 아래 모서리를 살짝 들어 넘기는 책임을 보여 준다.
  private peekCoverOnce() {
    if (this.coverPeeked || this.reduceMotion) return;
    this.coverPeeked = true;
    this.coverPeekTimer = setTimeout(() => {
      if (this.attached && this.snapshot.index === 0) void this.engine.peekNextPage();
    }, 900);
  }
}
