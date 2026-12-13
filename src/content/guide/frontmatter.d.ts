declare module "*.mdx" {
  import type { ComponentType } from "react";

  export const frontmatter: {
    title: string;
    description: string;
    tags: string[];
    author: string;
    date?: string;
  };
  const Content: ComponentType;
  export default Content;
}
