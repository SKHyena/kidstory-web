"use client";

import Image from "next/image";
import { APP_STORE_URL } from "@/lib/app-links";
import { trackAppDownload } from "@/lib/analytics";

/**
 * App Store 로 가는 링크. 기본은 애플이 제공한 배지 그림이다.
 * 배지는 색·모양·글자를 바꾸지 않고 움직이지 않으며, 한 화면에 한 번만 쓴다(애플 마케팅 지침).
 * 같은 화면에 배지가 이미 있으면 `text` 로 로고 없는 글자 버튼을 쓴다.
 */
export function AppStoreDownload({ text = false }: { text?: boolean }) {
  return (
    <a
      className={text ? "store-link" : "store-badge"}
      href={APP_STORE_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackAppDownload("ios")}
    >
      {text ? (
        "App Store에서 받기"
      ) : (
        <Image
          src="/images/badges/app-store-ko.svg"
          alt="App Store에서 다운로드 하기"
          width={130}
          height={40}
          unoptimized
        />
      )}
    </a>
  );
}
