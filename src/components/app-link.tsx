"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * 앱으로 보내는 링크. 휴대전화·태블릿은 기기에 맞는 스토어로(`/go/app`), PC 는 홈페이지의 내려받기 안내로 보낸다.
 * 어디서 눌렀는지는 utm 값으로 남긴다(서버 docs/signup-source.md). `content` 가 utm_content 다.
 */
export function AppLink({
  content,
  className,
  onClick,
  children,
}: {
  content: string;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  const store = `/go/app?utm_source=homepage&utm_medium=classic_story&utm_content=${encodeURIComponent(content)}`;
  const [href, setHref] = useState(store);
  useEffect(() => {
    const agent = navigator.userAgent;
    // iPadOS 는 데스크톱 Safari 로 보고하므로 터치 지점 수로 가려낸다.
    const handheld =
      /android|iphone|ipad|ipod/i.test(agent) || (/macintosh/i.test(agent) && navigator.maxTouchPoints > 1);
    if (!handheld) setHref("/#download");
  }, []);
  return (
    <a className={className} href={href} onClick={onClick} data-kr-control>
      {children}
    </a>
  );
}
