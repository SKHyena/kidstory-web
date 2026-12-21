import { type NextRequest } from "next/server";

import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/app-links";

/**
 * 광고용 스토어 이동 주소 (/go/android, /go/ios).
 *
 * Meta 트래픽 캠페인은 광고 URL에 스토어 주소를 막고, 302 리다이렉트도
 * 따라가서 스토어 URL로 판정한다(#1487810). 그래서 200 페이지를 주고
 * 브라우저에서 스크립트로 넘긴다. 스크립트가 안 돌 때를 위해 버튼도 둔다.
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

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function storePage(target: string, store: string): string {
  const href = escapeHtml(target);
  // JSON 문자열 안에서 </script>로 빠져나가지 못하게 막는다.
  const js = JSON.stringify(target).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>키즈스토리</title>
<style>
body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",sans-serif;background:#fff8ef;color:#3b2f2a}
img{width:96px;height:96px;border-radius:22px}
a{padding:14px 28px;border-radius:999px;background:#ff8a3d;color:#fff;font-weight:700;text-decoration:none}
</style>
</head>
<body>
<img src="/icon.png" alt="키즈스토리">
<p>${store}로 이동하고 있어요…</p>
<a href="${href}">${store}에서 받기</a>
<script>location.replace(${js});</script>
</body>
</html>`;
}

function html(body: string): Response {
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ platform: string }> },
) {
  const { platform } = await params;
  if (platform === "android") {
    return html(storePage(playUrl(request.nextUrl.searchParams), "Google Play"));
  }
  if (platform === "ios" && APP_STORE_URL) {
    return html(storePage(APP_STORE_URL, "App Store"));
  }
  return Response.redirect(new URL("/", request.url), 302);
}
