import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import remarkFrontmatter from "remark-frontmatter";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";
import remarkGuideOutline from "./src/content/guide/remark-guide-outline.mjs";

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "js", "jsx", "mdx"],
};

export default createMDX({
  options: { remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter, remarkGuideOutline] },
})(nextConfig);
