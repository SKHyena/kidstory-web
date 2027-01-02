"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { playStoreUrl } from "@/lib/app-links";
import { trackAppDownload } from "@/lib/analytics";

/** 광고로 온 방문이면 그 utm을, 아니면 homepage를 유입 경로로 넘긴다. */
const SOURCE = "homepage";

/**
 * Google Play 로 가는 링크. 기본은 구글이 제공한 배지 그림이다(색·구성을 바꾸지 않는다).
 * 같은 화면에 배지가 이미 있으면 `text` 로 로고 없는 글자 버튼을 쓴다.
 */
export function AndroidDownload({ text = false }: { text?: boolean }) {
  const [href, setHref] = useState(() => playStoreUrl(new URLSearchParams(), SOURCE));
  useEffect(() => setHref(playStoreUrl(new URLSearchParams(window.location.search), SOURCE)), []);

  return (
    <a
      className={text ? "store-link" : "store-badge store-badge-play"}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackAppDownload("android")}
    >
      {text ? (
        "Google Play에서 받기"
      ) : (
        <Image
          src="/images/badges/google-play-ko.png"
          alt="Google Play에서 다운로드"
          width={646}
          height={250}
          sizes="200px"
        />
      )}
    </a>
  );
}
