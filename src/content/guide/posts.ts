import PhotoStorybook, { frontmatter } from "./photo-to-personalized-storybook.mdx";

export const pictureBookGuide = {
  slug: "photo-to-personalized-storybook",
  ...frontmatter,
  image: "/images/landing/story-5.webp",
  imageAlt: "보라색 드레스를 입고 숲속 바위에 앉은 동화 주인공",
  Content: PhotoStorybook,
};

export const pictureBookGuidePath = `/guide/${pictureBookGuide.slug}`;
