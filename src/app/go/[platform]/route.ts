import { NextResponse, type NextRequest } from "next/server";

import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/app-links";

/**
 * 광고용 스토어 리다이렉트.
 *
 * Meta 트래픽 캠페인은 광고 URL에 스토어 주소를 직접 넣지 못하게 막는다.
 * 그래서 광고는 /go/android, /go/ios 로 보내고 여기서 스토어로 넘긴다.
 *
 * - android: 받은 utm_* 값을 Play `referrer`에 담아 넘긴다. 설치 후
 *   Firebase Analytics가 Play Install Referrer로 캠페인을 읽는다.
 * - ios: App Store는 provider token 없이는 캠페인을 붙일 수 없어 그대로 넘긴다.
 */

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

function playUrl(params: URLSearchParams): string {
  const referrer = new URLSearchParams();
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) referrer.set(key, value);
  }
  const ref = referrer.toString();
  return ref ? `${PLAY_STORE_URL}&referrer=${encodeURIComponent(ref)}` : PLAY_STORE_URL;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ platform: string }> },
) {
  const { platform } = await params;
  let target: string;
  if (platform === "android") {
    target = playUrl(request.nextUrl.searchParams);
  } else if (platform === "ios" && APP_STORE_URL) {
    target = APP_STORE_URL;
  } else {
    target = new URL("/", request.url).toString();
  }
  const response = NextResponse.redirect(target, 302);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
