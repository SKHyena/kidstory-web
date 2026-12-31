/**
 * 명작 동화 데이터. 앱과 같은 서버의 공개 조회(`GET /public/classics`)를 서버 컴포넌트에서만 부른다.
 * 응답 모양은 앱의 `GET /featured-stories` 와 같다(서버 docs/classics.md).
 */

/** 운영 API 주소. 로컬 개발에서는 `KIDSTORY_API_URL` 로 바꾼다. */
const API_URL = (process.env.KIDSTORY_API_URL ?? "https://kidstory-api.skhyena.com").replace(/\/$/, "");

/** 명작을 고치거나 내리면 이 시간 안에 홈페이지에 반영된다. */
const REVALIDATE_SECONDS = 600;

export interface ClassicCard {
  id: number;
  title: string;
  summary: string | null;
  /** 원작 표기. 예: `그림 형제(1812)` */
  origin: string | null;
  category: "world" | "korean" | null;
  /** 작은 표지(320×480). */
  thumbnail: string | null;
  /** 읽기 화면 표지에 쓰는 큰 그림. */
  cover_image_url: string | null;
  page_count: number;
  has_audio: boolean;
}

/** 장 안의 문단. 그림 한 장 위에서 하나씩 보여 주고 낭독도 문단 단위다. */
export interface ClassicBeat {
  text: string;
  audio_url: string | null;
}

export interface ClassicPage {
  page_number: number;
  text: string | null;
  image_url: string | null;
  audio_url: string | null;
  beats: ClassicBeat[];
}

export interface ClassicStory extends ClassicCard {
  pages: ClassicPage[];
}

async function request(path: string): Promise<Response> {
  return fetch(`${API_URL}${path}`, { next: { revalidate: REVALIDATE_SECONDS } });
}

/** 공개된 명작 목록(서재 순서). 서버에 닿지 못하면 던진다(이전에 만든 화면을 그대로 둔다). */
export async function getClassics(): Promise<ClassicCard[]> {
  const res = await request("/public/classics");
  if (!res.ok) throw new Error(`명작 목록을 불러오지 못했습니다 (${res.status})`);
  return res.json();
}

/** 명작 한 편과 모든 장. 없거나 내려간 명작이면 null. */
export async function getClassic(id: number): Promise<ClassicStory | null> {
  const res = await request(`/public/classics/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`명작을 불러오지 못했습니다 (${res.status})`);
  const story: ClassicStory = await res.json();
  return { ...story, pages: [...story.pages].sort((a, b) => a.page_number - b.page_number) };
}

/** 읽기 화면이 차례로 보여 줄 문단. 문단이 없으면 본문 전체가 한 문단이다(앱 `readingBeats`). */
export function readingBeats(page: ClassicPage): ClassicBeat[] {
  const beats = (page.beats ?? []).filter((beat) => beat.text);
  return beats.length > 0 ? beats : [{ text: page.text ?? "", audio_url: page.audio_url }];
}

export const classicPath = (id: number) => `/stories/${id}`;
