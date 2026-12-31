"use client";

import { sendGAEvent } from "@next/third-parties/google";
import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/app-links";

/** These measure button clicks, not completed app installations. */
export function trackAppDownload(platform: "ios" | "android") {
  // Match the production-only GoogleAnalytics component in the root layout.
  if (process.env.NODE_ENV !== "production") return;

  sendGAEvent("event", platform === "ios" ? "app_store_click" : "play_store_click", {
    app_platform: platform,
    button_location: "download_section",
    link_url: platform === "ios" ? APP_STORE_URL : PLAY_STORE_URL,
  });
}

/**
 * 명작 동화 읽기(/stories/{id}) 이벤트. 어느 명작인지는 `classic_id`·`classic_title` 로 구분한다.
 * - classic_story_open: 읽기 화면에 들어옴
 * - classic_story_listen: 낭독을 처음 재생함
 * - classic_story_complete: 다 읽은 화면에 닿음
 * - classic_story_cta_click: 다 읽은 화면에서 앱으로 가는 버튼을 누름
 */
export function trackClassic(
  event: "classic_story_open" | "classic_story_listen" | "classic_story_complete" | "classic_story_cta_click",
  id: number,
  title: string,
) {
  if (process.env.NODE_ENV !== "production") return;

  sendGAEvent("event", event, { classic_id: id, classic_title: title });
}
