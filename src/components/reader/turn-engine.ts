/**
 * 책장 넘김의 상태와 동작. 앱 `TurnPageController`·`TurnAnimationController` 를 옮겼다.
 *
 * 장마다 진행값(0 = 펼쳐짐, 1 = 다 넘어감)을 하나씩 갖고, 탭·드래그·코드 호출이 그 값을 움직인다.
 * 화면은 `onValue` 로 값이 바뀐 장을, `onStructure` 로 그려야 할 장 목록이 바뀐 때를 전달받는다.
 */
import { clamp, TurnPose } from "./turn-geometry";

type Curve = (t: number) => number;

/** CSS `cubic-bezier` 와 같은 곡선(Flutter `Cubic`). */
function cubic(x1: number, y1: number, x2: number, y2: number): Curve {
  const sample = (a: number, b: number, s: number) => 3 * a * (1 - s) * (1 - s) * s + 3 * b * (1 - s) * s * s + s * s * s;
  return (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (sample(x1, x2, mid) < t) lo = mid;
      else hi = mid;
    }
    return sample(y1, y2, (lo + hi) / 2);
  };
}

const easeIn = cubic(0.42, 0, 1, 1);
const easeOut = cubic(0, 0, 0.58, 1);
const easeInOutCubic = cubic(0.645, 0.045, 0.355, 1);
const easeOutCubic = cubic(0.215, 0.61, 0.355, 1);

/** 들린 모서리가 잡은 지점과 장 가장자리 사이 간격을 좁히는 동안 손가락이 가는 폭(너비 대비). */
const CATCH_UP_RATIO = 0.3;
/** 뒤로 넘김으로 치는 최소 이동(진행값 단위, 1 = 너비 2배). 장 한가운데의 실수 드래그를 거른다. */
const BACK_MIN_TRAVEL = 0.06;
/** 살짝 들었다 놓을 때의 진행값. */
const PEEK_VALUE = 0.07;

interface Running {
  from: number;
  to: number;
  startedAt: number;
  ms: number;
  curve: Curve;
  finish: (completed: boolean) => void;
}

export interface TurnCallbacks {
  /** 탭으로 장을 넘긴 뒤. */
  onTap(forward: boolean): void;
  /** 드래그로 장을 넘긴 뒤. */
  onSwipe(forward: boolean): void;
  /** 탭이 장을 넘기기 전. true 면 탭을 가져간다(장을 넘기지 않는다). */
  onTapIntercept(forward: boolean): boolean;
  /** 드래그 방향이 정해진 때. true 면 드래그를 가져간다(종이를 들지 않는다). */
  onSwipeIntercept(forward: boolean): boolean;
  onInterceptedSwipeUpdate(travel: number): void;
  onInterceptedSwipeEnd(travel: number, velocity: number, width: number): void;
}

export class TurnEngine {
  readonly values: number[];
  readonly poses: TurnPose[];
  currentIndex = 0;

  /** [i] 장의 진행값이나 자세가 바뀌었다. */
  onValue: (index: number) => void = () => {};
  /** 움직이는 장이나 현재 장이 바뀌어, 화면에 올려 둘 장 목록을 다시 계산해야 한다. */
  onStructure: () => void = () => {};

  private readonly running = new Map<number, Running>();
  private frame = 0;
  private disposed = false;

  // 진행 중인 드래그
  private dragStart: Point2 | null = null;
  private dragDx = 0;
  private dragWidth = 1;
  private turnForward: boolean | null = null;
  private swipeIntercepted = false;

  constructor(
    readonly itemCount: number,
    /** 한 장을 넘기는 시간(ms). */
    private readonly durationMs: number,
    /** 드래그로 넘겼다고 치는 이동(진행값 단위, 1 = 너비 2배). */
    private readonly thresholdValue: number,
    private readonly callbacks: TurnCallbacks,
  ) {
    this.values = Array.from({ length: itemCount }, () => 0);
    this.poses = Array.from({ length: itemCount }, () => new TurnPose());
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    for (const run of this.running.values()) run.finish(false);
    this.running.clear();
  }

  private get previousPage(): number | null {
    return this.currentIndex > 0 ? this.currentIndex - 1 : null;
  }

  private get currentPage(): number | null {
    return this.currentIndex < this.itemCount - 1 ? this.currentIndex : null;
  }

  isAnimating(index: number): boolean {
    return this.running.has(index);
  }

  /**
   * 화면에 올려 둘 장. 현재 장과 앞뒤 장(뒤로 끌어올 장, 미리 받아 둘 장), 움직이는 장과 그 아래 드러나는 장.
   */
  visiblePages(): number[] {
    const pages = new Set<number>();
    const add = (i: number) => {
      if (i >= 0 && i < this.itemCount) pages.add(i);
    };
    add(this.currentIndex - 1);
    add(this.currentIndex);
    add(this.currentIndex + 1);
    for (let i = 0; i < this.itemCount; i++) {
      if (this.running.has(i) || (this.values[i] > 0 && this.values[i] < 1)) {
        add(i);
        for (let below = i + 1; below < this.itemCount; below++) {
          if (this.values[below] < 1) {
            add(below);
            break;
          }
        }
      }
    }
    return [...pages].sort((a, b) => a - b);
  }

  // ── 값 움직이기 ──────────────────────────────────────────────

  private setValue(index: number, value: number) {
    this.stop(index);
    this.values[index] = value;
    this.onValue(index);
  }

  private stop(index: number) {
    const run = this.running.get(index);
    if (!run) return;
    this.running.delete(index);
    run.finish(false);
  }

  private animateTo(index: number, target: number, ms: number, curve: Curve): Promise<boolean> {
    this.stop(index);
    if (this.values[index] === target || this.disposed) return Promise.resolve(true);
    return new Promise((finish) => {
      this.running.set(index, { from: this.values[index], to: target, startedAt: performance.now(), ms, curve, finish });
      this.onStructure();
      if (!this.frame) this.frame = requestAnimationFrame(this.tick);
    });
  }

  private readonly tick = (now: number) => {
    this.frame = 0;
    let settled = false;
    for (const [index, run] of [...this.running]) {
      const t = run.ms <= 0 ? 1 : clamp((now - run.startedAt) / run.ms, 0, 1);
      this.values[index] = run.from + (run.to - run.from) * run.curve(t);
      if (t >= 1) {
        this.values[index] = run.to;
        this.running.delete(index);
        settled = true;
      }
      this.onValue(index);
      if (t >= 1) run.finish(true);
    }
    if (settled) this.onStructure();
    if (this.running.size > 0 && !this.frame) this.frame = requestAnimationFrame(this.tick);
  };

  /**
   * 멈춰 있던 장(탭)은 천천히 시작해 천천히 끝나고, 이미 움직이던 장(드래그를 놓음)은 남은 거리에
   * 비례한 시간 동안 감속만 해서 손가락에서 자연스럽게 이어진다.
   */
  private animate(index: number, target: number): Promise<boolean> {
    const value = this.values[index];
    const distance = Math.abs(target - value);
    if (distance === 0) return Promise.resolve(true);
    const fromRest = value === 0 || value === 1;
    const scale = fromRest ? 1 : 0.4 + 0.6 * distance;
    return this.animateTo(index, target, this.durationMs * scale, fromRest ? easeInOutCubic : easeOutCubic);
  }

  private turnNext() {
    const page = this.currentPage;
    if (page === null) return;
    void this.animate(page, 1);
    this.currentIndex++;
    this.onStructure();
  }

  private turnPrevious() {
    const page = this.previousPage;
    if (page === null) return;
    void this.animate(page, 0);
    this.currentIndex--;
    this.onStructure();
  }

  private async revert() {
    const previous = this.previousPage;
    if (previous !== null && this.values[previous] !== 1) await this.animate(previous, 1);
    const current = this.currentPage;
    if (current !== null && this.values[current] !== 0) await this.animate(current, 0);
  }

  // ── 코드로 넘기기 ────────────────────────────────────────────

  nextPage() {
    const page = this.currentPage;
    if (page !== null) this.poses[page].reset();
    this.turnNext();
  }

  previousPageTurn() {
    const page = this.previousPage;
    if (page !== null) this.poses[page].reset();
    this.turnPrevious();
  }

  /** 현재 장의 아래 모서리를 살짝 들었다 놓아 넘길 수 있음을 알린다. 마지막 장이면 아무 일도 없다. */
  async peekNextPage() {
    const page = this.currentPage;
    if (page === null || this.running.has(page) || this.values[page] !== 0) return;
    this.poses[page].reset();
    if (await this.animateTo(page, PEEK_VALUE, 220, easeOut)) await this.animateTo(page, 0, 320, easeIn);
  }

  /** [index] 장으로 한 번에 간다(넘김 효과는 한 번). */
  jumpTo(index: number) {
    if (index === this.currentIndex || index < 0 || index >= this.itemCount) return;
    const forward = index > this.currentIndex;
    const from = this.currentIndex;
    for (const pose of this.poses) pose.reset();
    for (let i = 0; i < this.itemCount; i++) {
      if (i === from) continue;
      this.setValue(i, i < index ? 1 : 0);
    }
    this.currentIndex = index;
    if (forward) {
      this.setValue(index, 0);
      void this.animate(from, 1);
    } else {
      this.setValue(index, 1);
      void this.animate(index, 0);
    }
    this.onStructure();
  }

  /** 넘김 없이 표지로 돌아간다(처음부터 다시 읽기). */
  reset() {
    for (const pose of this.poses) pose.reset();
    this.currentIndex = 0;
    for (let i = 0; i < this.itemCount; i++) this.setValue(i, 0);
    this.onStructure();
  }

  // ── 탭 ───────────────────────────────────────────────────────

  /** 오른쪽 절반은 다음 장, 왼쪽 절반은 이전 장. 탭한 쪽(위·아래) 모서리를 든다. */
  tap(x: number, y: number, width: number, height: number) {
    const forward = x > width / 2;
    if (this.callbacks.onTapIntercept(forward)) return;
    const fromBottom = y > height / 2;
    if (forward) {
      const page = this.currentPage;
      if (page !== null) this.poses[page].reset(fromBottom);
      this.turnNext();
    } else {
      const page = this.previousPage;
      if (page !== null) this.poses[page].reset(fromBottom);
      this.turnPrevious();
    }
    this.callbacks.onTap(forward);
  }

  // ── 드래그 ───────────────────────────────────────────────────

  /** 손가락이 처음 닿은 지점. 이동 거리는 여기서부터 잰다. */
  beginDrag(x: number, y: number) {
    this.dragStart = { x, y };
    this.dragDx = 0;
    this.turnForward = null;
    this.swipeIntercepted = false;
  }

  moveDrag(x: number, y: number, width: number, height: number) {
    const start = this.dragStart;
    if (!start) return;
    this.dragWidth = width;
    const dx = x - start.x - this.dragDx;
    this.dragDx = x - start.x;

    if (this.turnForward === null) {
      if (dx === 0) return;
      const forward = dx < 0;
      this.turnForward = forward;
      this.swipeIntercepted = this.callbacks.onSwipeIntercept(forward);
      if (this.swipeIntercepted) {
        this.callbacks.onInterceptedSwipeUpdate(this.travel(forward));
        return;
      }
      const lifted = forward ? this.currentPage : this.previousPage;
      if (lifted !== null) this.poses[lifted].reset(start.y > height / 2);
    }
    const forward = this.turnForward;
    if (this.swipeIntercepted) {
      this.callbacks.onInterceptedSwipeUpdate(this.travel(forward));
      return;
    }
    const page = forward ? this.currentPage : this.previousPage;
    if (page === null) return;
    this.poses[page].drag(y - start.y);

    // 진행값 t 에서 모서리는 x = w − 2wt 에 놓인다. 앞으로 넘김은 x = w, 뒤로 넘김은 x = −w 에서 쉰다.
    const restX = forward ? width : -width;
    // 모서리는 제자리에서 출발해(장 가운데를 잡아도 튀지 않게) 손가락이 너비의 30%를 가는 동안
    // 손가락과의 간격을 좁힌 뒤 손가락을 1:1로 따라간다.
    const travel = forward ? start.x - x : x - start.x;
    const remaining = 1 - clamp(travel / (width * CATCH_UP_RATIO), 0, 1);
    // 돌아오는 장은 모서리가 아니라 접힘선(x = (w + 모서리) / 2)에서 가장자리가 보인다. 그래서
    // 접힘선을 책등(0)에서 출발시켜 같은 방식으로 손가락에 붙인다.
    const cornerX = forward ? x + (restX - start.x) * remaining : 2 * (x - start.x * remaining) - width;
    this.setValue(page, clamp((width - cornerX) / (2 * width), 0, 1));
  }

  /** 넘김 방향으로 손가락이 간 거리(그 방향이면 양수). */
  private travel(forward: boolean): number {
    return forward ? -this.dragDx : this.dragDx;
  }

  /** [velocityX] 는 손을 뗄 때의 가로 속도(px/s, 오른쪽이 양수). */
  endDrag(velocityX: number) {
    const forward = this.turnForward;
    this.turnForward = null;
    this.dragStart = null;
    if (forward === null) return;
    if (this.swipeIntercepted) {
      this.swipeIntercepted = false;
      this.callbacks.onInterceptedSwipeEnd(this.travel(forward), forward ? -velocityX : velocityX, this.dragWidth);
      return;
    }
    // 들린 장이 없으면(첫 장·마지막 장) 넘기지도, 알리지도 않는다.
    const dragged = forward ? this.currentPage : this.previousPage;
    if (dragged === null) return;

    // 읽기 화면은 튕기는 속도로는 넘기지 않고, 손가락이 실제로 간 거리로만 판정한다.
    const travel = this.travel(forward) / (2 * this.dragWidth);
    // 뒤로 넘김은 보이는 가장자리를 따른다: 일부러 끈 뒤 가장자리가 가운데를 넘었을 때 넘어간다.
    const shouldTurn = forward
      ? travel >= this.thresholdValue
      : travel >= BACK_MIN_TRAVEL && this.values[dragged] <= 0.5;
    const turnedTarget = forward ? 1 : 0;
    this.poses[dragged].release(this.values[dragged], shouldTurn ? turnedTarget : 1 - turnedTarget);

    if (shouldTurn) {
      if (forward) this.turnNext();
      else this.turnPrevious();
      this.callbacks.onSwipe(forward);
    } else {
      void this.revert();
    }
  }
}

interface Point2 {
  x: number;
  y: number;
}
