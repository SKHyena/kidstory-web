import PhotoStorybook, { frontmatter as photo } from "./photo-to-personalized-storybook.mdx";
import HabitStory, { frontmatter as habit } from "./habit-story.mdx";
import FriendsAndObjects, { frontmatter as references } from "./friends-and-objects.mdx";

import BedtimeQuestions, { frontmatter as bedtime } from "./bedtime-questions.mdx";

const pictureBookGuide = {
  slug: "photo-to-personalized-storybook",
  ...photo,
  titleLines: ["아이 사진 한 장으로", "맞춤 그림책", "만드는 법"],
  lead: "캐릭터를 만들고 이야기의 방향을 정해 보세요. 원고가 나오면 제목과 페이지별 문장을 직접 고친 뒤, 마음에 드는 삽화와 낭독을 골라 첫 그림책을 완성할 수 있어요.",
  image: "/images/landing/story-5.webp",
  imageAlt: "보라색 드레스를 입고 숲속 바위에 앉은 동화 주인공",
  imageCaption: "완성된 그림책의 한 장면",
  source: {
    image: "/images/landing/harin-photo-example-v3.webp",
    alt: "보라색 티셔츠를 입은 AI 생성 인물 예시",
    caption: "AI 생성 예시 사진",
  },
  Content: PhotoStorybook,
};

export const guidePosts = [
  {
    slug: "bedtime-questions",
    ...bedtime,
    titleLines: ["아이 잠자리 동화 읽어주기,", "대화를 시작하는", "질문 5가지"],
    lead: "오늘 밤엔 아이가 오래 바라보는 그림에서 잠깐 멈춰 보세요. “여기서 뭐가 제일 마음에 들어?” 한마디면 충분해요. 아이가 손가락으로 짚어 주면 그곳을 함께 바라봐 주세요.",
    actionLabel: "질문 5가지 보기",
    image: "/images/guide/reference-rabbit-story.webp",
    imageAlt: "보라색 목도리를 두른 토끼 인형을 안고 정원으로 가는 아이",
    imageCaption: "토끼와 함께 떠나는 그림책 속 모험",
    source: null,
    Content: BedtimeQuestions,
  },
  pictureBookGuide,
  {
    slug: "habit-story",
    ...habit,
    titleLines: ["꾸준히 해보고 싶은 습관,", "동화로", "연습하기"],
    lead: "아이가 주인공이 되어 작은 행동을 연습하는 그림책을 만들어 보세요. 책을 읽고 나서 이야기 속 행동을 함께 해볼 수 있어요.",
    image: "/images/guide/habit-story.webp",
    imageAlt: "노란 블록을 바구니에 넣으며 장난감을 정리하는 아이",
    imageCaption: "장난감 정리를 담은 설명용 삽화",
    source: null,
    Content: HabitStory,
  },
  {
    slug: "friends-and-objects",
    ...references,
    titleLines: ["좋아하는 친구와 물건을", "사진으로", "동화에 넣는 법"],
    lead: "아이의 단짝이나 아끼는 인형 사진을 등록해 보세요. 사진은 삽화에 참고하고, 이야기에 어떤 역할로 등장할지도 직접 정할 수 있어요.",
    image: "/images/guide/reference-rabbit-story.webp",
    imageAlt: "보라색 목도리를 두른 토끼 인형을 품에 안고 정원으로 가는 아이",
    imageCaption: "참고 사진을 그림책에 담은 설명용 삽화",
    source: {
      image: "/images/guide/reference-rabbit-photo.webp",
      alt: "보라색 목도리를 두른 아이보리색 토끼 인형",
      caption: "AI 생성 예시 사진",
    },
    Content: FriendsAndObjects,
  },
];

export function guidePath(slug: string) {
  return `/guide/${slug}`;
}
