declare module "*.mdx" {
  import type { ComponentType } from "react";

  export const frontmatter: {
    title: string;
    description: string;
    tags: string[];
    author: string;
    /** 실제 공개일. 비어 있으면 초안이라 목록·사이트맵·검색에 내보내지 않는다. */
    date?: string;
    /** 내용을 고친 날. 고친 적이 없으면 비운다. */
    updated?: string;
  };
  /** `remark-guide-outline` 이 글에서 뽑아 주는 목차(`##` 제목)와 읽는 데 걸리는 시간(분). */
  export const outline: {
    sections: { id: string; text: string }[];
    minutes: number;
  };
  const Content: ComponentType<{ components?: Record<string, ComponentType<never>> }>;
  export default Content;
}
