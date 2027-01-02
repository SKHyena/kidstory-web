import PhotoStorybook, { frontmatter as photo, outline as photoOutline } from "./photo-to-personalized-storybook.mdx";
import HabitStory, { frontmatter as habit, outline as habitOutline } from "./habit-story.mdx";
import FriendsAndObjects, { frontmatter as references, outline as referencesOutline } from "./friends-and-objects.mdx";
import BedtimeQuestions, { frontmatter as bedtime, outline as bedtimeOutline } from "./bedtime-questions.mdx";

/**
 * 가이드 목록. 제목·설명·태그·날짜는 각 MDX 머리말에서, 목차와 읽는 시간은 본문에서 오고,
 * 여기서는 주소와 대표 그림만 정한다.
 * 대표 그림은 16:9 로 잘려 보인다. 목록·글 머리·공유 미리보기에 함께 쓴다.
 */
export const guidePosts = [
  {
    slug: "bedtime-questions",
    ...bedtime,
    image: "/images/guide/reference-rabbit-story.webp",
    imageAlt: "보라색 목도리를 두른 토끼 인형을 안고 정원으로 가는 아이",
    imageCaption: "이 글에서 예로 드는 장면이에요.",
    outline: bedtimeOutline,
    Content: BedtimeQuestions,
  },
  {
    slug: "photo-to-personalized-storybook",
    ...photo,
    image: "/images/guide/cover-photo-to-storybook.webp",
    imageAlt: "아이 사진, 그 사진으로 만든 수채화 캐릭터, 캐릭터가 주인공으로 나온 동화 장면이 차례로 놓인 모습",
    imageCaption: "사진 한 장 → 캐릭터 → 동화 속 장면. 사진은 AI로 만든 예시예요.",
    outline: photoOutline,
    Content: PhotoStorybook,
  },
  {
    slug: "habit-story",
    ...habit,
    image: "/images/guide/habit-story.webp",
    imageAlt: "노란 블록을 바구니에 넣으며 장난감을 정리하는 아이",
    imageCaption: "장난감 정리를 담은 설명용 삽화예요.",
    outline: habitOutline,
    Content: HabitStory,
  },
  {
    slug: "friends-and-objects",
    ...references,
    image: "/images/guide/cover-friends-and-objects.webp",
    imageAlt: "보라색 목도리를 두른 토끼 인형 사진과, 그 인형을 안고 정원 길을 걷는 아이의 동화 장면",
    imageCaption: "등록한 인형 사진 → 동화 속 장면. 사진은 AI로 만든 예시예요.",
    outline: referencesOutline,
    Content: FriendsAndObjects,
  },
];

export type GuidePost = (typeof guidePosts)[number];
export type GuideSection = GuidePost["outline"]["sections"][number];

/** 처음 온 보호자에게 먼저 권하는 글. 목록 맨 위에 크게 보인다. */
export const STARTER_SLUG = "photo-to-personalized-storybook";

/** 공개한 글만. 발행일이 없는 글은 초안이다. */
export const publishedPosts = guidePosts.filter((post) => post.date);

export function guidePath(slug: string) {
  return `/guide/${slug}`;
}

/** `2026-12-13` → `2026.12.13` */
export function formatDate(date: string) {
  return date.replaceAll("-", ".");
}
