"use client";

import { useEffect, useState } from "react";
import type { GuideSection } from "@/content/guide/posts";

/** 글 옆에 붙어 다니는 목차. 지금 읽고 있는 제목을 짚어 준다. */
export function GuideToc({ sections }: { sections: GuideSection[] }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const headings = sections.flatMap(({ id }) => document.getElementById(id) ?? []);
    if (!headings.length) return;
    function update() {
      // 화면 위에서 1/3 선을 지난 마지막 제목이 지금 읽는 곳이다.
      const line = window.innerHeight / 3;
      let current = headings[0].id;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= line) current = heading.id;
      }
      setActive(current);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);

  return (
    <nav className="guide-toc" aria-label="이 글의 순서">
      <p className="guide-toc-title">이 글의 순서</p>
      <ol>
        {sections.map(({ id, text }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={active === id ? "location" : undefined}>{text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
