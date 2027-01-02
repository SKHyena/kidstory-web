"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export type GuideCard = {
  href: string;
  title: string;
  description: string;
  tags: string[];
  date: string;
  minutes: number;
  image: string;
  /** 처음 온 보호자에게 먼저 권하는 글. */
  starter: boolean;
};

/** 가이드 목록. 태그를 누르면 그 주제의 글만 남는다. */
export function GuideList({ posts }: { posts: GuideCard[] }) {
  const [tag, setTag] = useState<string | null>(null);
  const tags = [...new Set(posts.flatMap((post) => post.tags))];
  const shown = tag ? posts.filter((post) => post.tags.includes(tag)) : posts;
  // 전체를 볼 때만 '먼저 읽을 글'을 맨 위에 크게 둔다.
  const lead = tag ? undefined : posts.find((post) => post.starter);
  const rest = shown.filter((post) => post !== lead);

  return (
    <>
      <div className="guide-filter" role="group" aria-label="주제로 골라 보기">
        <button type="button" aria-pressed={tag === null} onClick={() => setTag(null)}>
          전체 <span>{posts.length}</span>
        </button>
        {tags.map((name) => (
          <button type="button" key={name} aria-pressed={tag === name} onClick={() => setTag(name)}>
            {name} <span>{posts.filter((post) => post.tags.includes(name)).length}</span>
          </button>
        ))}
      </div>

      {lead && <Card post={lead} lead />}
      <ul className="guide-cards">
        {rest.map((post) => (
          <li key={post.href}>
            <Card post={post} />
          </li>
        ))}
      </ul>
    </>
  );
}

function Card({ post, lead = false }: { post: GuideCard; lead?: boolean }) {
  return (
    <Link href={post.href} className={lead ? "guide-card guide-card--lead" : "guide-card"}>
      <span className="guide-card-media">
        <Image
          src={post.image}
          alt=""
          fill
          sizes={lead ? "(max-width: 760px) 92vw, 620px" : "(max-width: 760px) 92vw, 380px"}
          priority={lead}
        />
      </span>
      <span className="guide-card-copy">
        <span className="guide-card-tags">
          {lead && <em>처음이라면 이 글부터</em>}
          {post.tags.map((name) => <span key={name}>{name}</span>)}
        </span>
        <strong>{post.title}</strong>
        <span className="guide-card-desc">{post.description}</span>
        <span className="guide-card-meta">
          <time dateTime={post.date}>{post.date.replaceAll("-", ".")}</time> · 읽는 데 {post.minutes}분
        </span>
      </span>
    </Link>
  );
}
