import { type NextRequest } from "next/server";

import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/app-links";
import { GA_MEASUREMENT_ID } from "@/lib/site";

/**
 * 광고용 스토어 이동 주소.
 *
 * - /go/android, /go/ios: 플랫폼별로 나눈 광고(Meta)용.
 * - /go/app: 기기를 고를 수 없는 광고(네이버 검색)용. 접속 기기로 스토어를 고르고
 *   PC는 홈페이지로 보낸다.
 *
 * Meta 트래픽 캠페인은 광고 URL에 스토어 주소를 막고, 302 리다이렉트도
 * 따라가서 스토어 URL로 판정한다(#1487810). 그래서 200 페이지를 주고
 * 브라우저에서 스크립트로 넘긴다. 스크립트가 안 돌 때를 위해 버튼도 둔다.
 *
 * 이 페이지는 layout을 거치지 않아 GA4를 직접 싣는다. page_view가 주소의
 * utm_* 를 읽어 채널별 도착 수를 남기고, store_redirect 이벤트 전송이 끝나면
 * (최대 1.2초) 스토어로 넘긴다.
 *
 * - android: 받은 utm_* 값을 Play `referrer`에 담아 넘긴다. 설치 후
 *   Firebase Analytics가 Play Install Referrer로 캠페인을 읽는다.
 * - ios: App Store는 provider token 없이는 캠페인을 붙일 수 없어 그대로 넘긴다.
 */

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

/** GA 전송을 기다리는 최대 시간. 광고 차단기 등으로 gtag가 안 뜰 때의 안전장치다. */
const REDIRECT_FALLBACK_MS = 1200;

type Store = "android" | "ios";

function playUrl(params: URLSearchParams): string {
  const referrer = new URLSearchParams();
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) referrer.set(key, value);
  }
  const ref = referrer.toString();
  return ref ? `${PLAY_STORE_URL}&referrer=${encodeURIComponent(ref)}` : PLAY_STORE_URL;
}

/** PC 방문자는 utm을 유지한 채 홈페이지로 보낸다. */
function homeUrl(request: NextRequest): string {
  const url = new URL("/", request.url);
  for (const key of UTM_KEYS) {
    const value = request.nextUrl.searchParams.get(key);
    if (value) url.searchParams.set(key, value);
  }
  return url.toString();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** 스크립트 안에 넣을 JSON. </script>로 빠져나가지 못하게 막는다. */
function scriptJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/**
 * store가 null이면(/go/app) 브라우저에서 기기를 판별한다. 서버의 User-Agent만으로는
 * iPadOS(데스크톱 Safari로 보고함)를 가려낼 수 없어서다.
 */
function storePage(targets: { android: string; ios: string; home: string }, store: Store | null): string {
  const buttons: string[] = [];
  if (store !== "ios") {
    buttons.push(`<a href="${escapeHtml(targets.android)}">Google Play에서 받기</a>`);
  }
  if (store !== "android") {
    buttons.push(`<a href="${escapeHtml(targets.ios)}">App Store에서 받기</a>`);
  }
  const config = scriptJson({ ...targets, store, ga: GA_MEASUREMENT_ID, fallbackMs: REDIRECT_FALLBACK_MS });
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>키즈스토리</title>
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}"></script>
<style>
body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",sans-serif;background:#fff8ef;color:#3b2f2a}
img{width:96px;height:96px;border-radius:22px}
a{padding:14px 28px;border-radius:999px;background:#ff8a3d;color:#fff;font-weight:700;text-decoration:none}
</style>
</head>
<body>
<img src="/icon.png" alt="키즈스토리">
<p>스토어로 이동하고 있어요…</p>
${buttons.join("\n")}
<script>
(function () {
  var c = ${config};
  var store = c.store;
  if (!store) {
    var ua = navigator.userAgent;
    if (/android/i.test(ua)) store = "android";
    else if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) store = "ios";
    else store = "desktop";
  }
  var target = store === "android" ? c.android : store === "ios" ? c.ios : c.home;
  var done = false;
  function go() { if (done) return; done = true; location.replace(target); }
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  gtag("js", new Date());
  gtag("config", c.ga);
  gtag("event", "store_redirect", { store: store, event_callback: go, event_timeout: c.fallbackMs });
  setTimeout(go, c.fallbackMs);
})();
</script>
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
  const targets = {
    android: playUrl(request.nextUrl.searchParams),
    ios: APP_STORE_URL || PLAY_STORE_URL,
    home: homeUrl(request),
  };
  if (platform === "android") return html(storePage(targets, "android"));
  if (platform === "ios" && APP_STORE_URL) return html(storePage(targets, "ios"));
  if (platform === "app") return html(storePage(targets, null));
  return Response.redirect(new URL("/", request.url), 302);
}
