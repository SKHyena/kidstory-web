/**
 * 책장 넘김의 모양 계산과 그리기.
 *
 * 앱(kidstory-flutter `packages/turn_page_transition`)의 평면 접힘을 그대로 옮겼다. 들린 모서리의
 * 원래 자리와 지금 자리를 잇는 선분의 수직이등분선이 접힘선이고, 접힘선 너머는 뒤집혀 뒷면이 된다.
 * 오른쪽에서 왼쪽으로 넘기는 방향만 다룬다.
 */

export type Point = readonly [number, number];

/** 어느 모서리를 들었는지와 손가락이 세로로 당긴 양. 장마다 하나씩 둔다. */
export class TurnPose {
  /** 아래 모서리를 들었는지(아니면 위 모서리). */
  fromBottom = true;
  private dragDy = 0;
  // 손을 뗀 뒤 세로 당김이 남은 애니메이션 동안 서서히 0으로 돌아가게 한다.
  private releaseProgress: number | null = null;
  private releaseTarget: number | null = null;

  reset(fromBottom = true) {
    this.fromBottom = fromBottom;
    this.dragDy = 0;
    this.releaseProgress = null;
    this.releaseTarget = null;
  }

  drag(dy: number) {
    this.dragDy = dy;
    this.releaseProgress = null;
    this.releaseTarget = null;
  }

  release(progress: number, target: number) {
    this.releaseProgress = progress;
    this.releaseTarget = target;
  }

  dyAt(progress: number): number {
    const from = this.releaseProgress;
    const to = this.releaseTarget;
    if (from === null || to === null) return this.dragDy;
    const span = to - from;
    if (Math.abs(span) < 1e-6) return 0;
    return this.dragDy * clamp((to - progress) / span, 0, 1);
  }
}

export interface TurnGeometry {
  /** 0 = 펼쳐짐, 1 = 다 넘어감. */
  progress: number;
  /** 아직 들리지 않아 보이는 부분. */
  kept: Point[];
  /** 들린 부분의 뒷면(접힘선 기준으로 뒤집힌 자리). */
  flap: Point[];
  /** 접힘선 위의 한 점. */
  foldOrigin: Point;
  /** 접힘선의 단위 법선. 드러나는 쪽을 향한다. */
  normal: Point;
  /** 뒷면이 접힘선에서 뻗은 거리. */
  depth: number;
  turning: boolean;
}

/** 넘기는 도중 모서리가 떠오르는 높이(장 높이 대비). */
const LIFT_RATIO = 0.12;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1];

function limitDistance(p: Point, center: Point, radius: number): Point {
  const vx = p[0] - center[0];
  const vy = p[1] - center[1];
  const d = Math.hypot(vx, vy);
  return d > radius ? [center[0] + (vx * radius) / d, center[1] + (vy * radius) / d] : p;
}

/** 볼록 다각형을 반평면 `(p - origin) · normal >= 0` 으로 자른다(서덜랜드–호지먼). */
function clipHalfPlane(polygon: Point[], origin: Point, normal: Point): Point[] {
  const result: Point[] = [];
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const da = dot([a[0] - origin[0], a[1] - origin[1]], normal);
    const db = dot([b[0] - origin[0], b[1] - origin[1]], normal);
    if (da >= 0) result.push(a);
    if (da >= 0 !== db >= 0) {
      const k = da / (da - db);
      result.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
    }
  }
  return result;
}

export function computeTurn(w: number, h: number, progress: number, pose?: TurnPose): TurnGeometry {
  const t = clamp(progress, 0, 1);
  const rect: Point[] = [[0, 0], [w, 0], [w, h], [0, h]];
  const fromBottom = pose?.fromBottom ?? true;
  const cornerY = fromBottom ? h : 0;
  const corner: Point = [w, cornerY];

  // 모서리는 제자리에서 반대편까지 가로지르며 호를 그리고, 손가락의 세로 당김이 더해진다.
  const lift = h * LIFT_RATIO * Math.pow(Math.sin(Math.PI * t), 0.6) * (fromBottom ? -1 : 1);
  let liftedY = cornerY + lift + (pose?.dyAt(t) ?? 0);
  // 모서리는 자기 변을 넘어가지 않는다.
  liftedY = fromBottom ? Math.min(liftedY, h) : Math.max(liftedY, 0);
  let lifted: Point = [w - 2 * w * t, liftedY];
  // 종이는 늘어나지 않는다: 모서리는 책등에서 닿는 거리 안에 머문다.
  lifted = limitDistance(lifted, [0, cornerY], w);
  lifted = limitDistance(lifted, [0, h - cornerY], Math.hypot(w, h));

  const pullX = corner[0] - lifted[0];
  const pullY = corner[1] - lifted[1];
  const distance = Math.hypot(pullX, pullY);
  if (distance < 0.5) {
    return { progress: t, kept: rect, flap: [], foldOrigin: corner, normal: [1, 0], depth: 0, turning: false };
  }

  const normal: Point = [pullX / distance, pullY / distance];
  const origin: Point = [(corner[0] + lifted[0]) / 2, (corner[1] + lifted[1]) / 2];
  const kept = clipHalfPlane(rect, origin, [-normal[0], -normal[1]]);
  const revealed = clipHalfPlane(rect, origin, normal);
  const flap = revealed.map((p): Point => {
    const k = 2 * dot([p[0] - origin[0], p[1] - origin[1]], normal);
    return [p[0] - normal[0] * k, p[1] - normal[1] * k];
  });
  let depth = 0;
  for (const p of flap) depth = Math.max(depth, -dot([p[0] - origin[0], p[1] - origin[1]], normal));

  return { progress: t, kept, flap, foldOrigin: origin, normal, depth, turning: flap.length >= 3 && depth > 0.5 };
}

/** CSS `clip-path` 값. */
export function polygonCss(points: Point[]): string {
  return `polygon(${points.map(([x, y]) => `${x.toFixed(2)}px ${y.toFixed(2)}px`).join(",")})`;
}

/** 접힘선 기준 반사를 CSS `matrix()` 로. 뒷면에 비치는 장 내용을 뒤집어 놓는 데 쓴다. */
export function reflectionCss(g: TurnGeometry): string {
  const [nx, ny] = g.normal;
  const k = 2 * (g.foldOrigin[0] * nx + g.foldOrigin[1] * ny);
  const a = 1 - 2 * nx * nx;
  const b = -2 * nx * ny;
  const d = 1 - 2 * ny * ny;
  return `matrix(${a},${b},${b},${d},${k * nx},${k * ny})`;
}

/** 넘김 시작과 끝에서 그림자가 툭 나타나거나 사라지지 않게 한다. */
function shadowIntensity(progress: number): number {
  return clamp(progress * 6, 0, 1) * clamp((1 - progress) * 5, 0, 1);
}

function tracePolygon(ctx: CanvasRenderingContext2D, points: Point[], dx = 0, dy = 0) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x + dx, y + dy) : ctx.lineTo(x + dx, y + dy)));
  ctx.closePath();
}

/** 접힘선의 [normal] 쪽 반평면을 덮는 큰 사각형으로 자른다. */
function clipHalf(ctx: CanvasRenderingContext2D, origin: Point, normal: Point, length: number) {
  const dir: Point = [-normal[1], normal[0]];
  const a: Point = [origin[0] - dir[0] * length, origin[1] - dir[1] * length];
  const b: Point = [origin[0] + dir[0] * length, origin[1] + dir[1] * length];
  tracePolygon(ctx, [
    a,
    b,
    [b[0] + normal[0] * length, b[1] + normal[1] * length],
    [a[0] + normal[0] * length, a[1] + normal[1] * length],
  ]);
  ctx.clip();
}

/** 넘어가는 뒷면 종이(앱 `AppColors.overleaf`)와 그 위의 불투명도. */
const PAPER = [243, 238, 228] as const;
const PAPER_OPACITY = 0.94;

function paper(mixWith: 0 | 255, amount: number, alpha: number): string {
  const [r, g, b] = PAPER.map((c) => Math.round(c + (mixWith - c) * amount));
  return `rgba(${r},${g},${b},${alpha})`;
}

/**
 * 넘기는 장 위에 겹쳐 그리는 것: 다음 장에 떨어지는 접힘선 그림자, 남은 장 위의 뒷면 그림자,
 * 접힘선 음영과 반사광이 있는 뒷면 종이. 좌표는 CSS 픽셀이고 [ratio] 는 캔버스 배율이다.
 */
export function paintTurn(ctx: CanvasRenderingContext2D, g: TurnGeometry, w: number, h: number, ratio: number) {
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  if (!g.turning) return;
  const intensity = shadowIntensity(g.progress);
  const span = w + h;
  const [ox, oy] = g.foldOrigin;
  const [nx, ny] = g.normal;

  // 다음 장 위, 접힘선을 따라 떨어지는 그림자.
  const reach = clamp(g.depth * 0.35, 10, w * 0.18);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  clipHalf(ctx, g.foldOrigin, g.normal, span);
  const cast = ctx.createLinearGradient(ox, oy, ox + nx * reach, oy + ny * reach);
  cast.addColorStop(0, `rgba(0,0,0,${0.32 * intensity})`);
  cast.addColorStop(0.3, `rgba(0,0,0,${0.09 * intensity})`);
  cast.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = cast;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // 남은 장 위에 뒷면이 드리우는 흐린 그림자. 도형은 화면 밖에 그리고 그림자만 제자리에 떨어뜨린다.
  const push = 2 + 6 * intensity;
  const far = span * 4;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  clipHalf(ctx, g.foldOrigin, [-nx, -ny], span);
  ctx.shadowColor = `rgba(0,0,0,${0.3 * intensity})`;
  ctx.shadowBlur = 2 * (3 + 9 * intensity) * ratio;
  ctx.shadowOffsetX = far * ratio;
  ctx.fillStyle = "#000";
  tracePolygon(ctx, g.flap, -nx * push - far, -ny * push);
  ctx.fill();
  ctx.restore();

  // 뒷면 자리는 비워 둔다(그림자는 뒷면 아래에 깔린다).
  ctx.save();
  tracePolygon(ctx, g.flap);
  ctx.clip();
  ctx.clearRect(0, 0, w, h);
  ctx.restore();

  // 뒷면 종이: 접힘선의 어두운 골 → 휜 종이의 반사광 → 평평한 종이.
  const strong = Math.min(1, PAPER_OPACITY + 0.05);
  const sheet = ctx.createLinearGradient(ox, oy, ox - nx * g.depth, oy - ny * g.depth);
  sheet.addColorStop(0, paper(0, 0.22, strong));
  sheet.addColorStop(0.06, paper(0, 0.07, strong));
  sheet.addColorStop(0.22, paper(255, 0.35, strong));
  sheet.addColorStop(0.5, paper(0, 0, PAPER_OPACITY));
  sheet.addColorStop(1, paper(0, 0.06, PAPER_OPACITY));
  tracePolygon(ctx, g.flap);
  ctx.fillStyle = sheet;
  ctx.fill();
  ctx.strokeStyle = "rgba(131,121,143,0.35)";
  ctx.lineWidth = 0.8;
  ctx.lineJoin = "round";
  ctx.stroke();
}
