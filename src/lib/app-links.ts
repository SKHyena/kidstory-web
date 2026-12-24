/**
 * 앱 스토어 및 문의 링크 상수.
 *
 * 랜딩페이지의 모든 다운로드 CTA가 이 값을 참조하므로, 스토어 URL이 바뀌면
 * 이 파일만 고치면 된다.
 */

/** Android 패키지명 (kidstory-flutter의 applicationId와 동일) */
export const ANDROID_PACKAGE = "com.skhyena.kidstory";

/** Google Play 스토어 링크. 패키지명으로 확정되는 주소라 별도 설정이 필요 없다. */
export const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;

/** 광고·링크에서 넘어온 유입 정보로 이어서 넘기는 값. */
export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

/**
 * 유입 정보(utm_*)를 `referrer`에 담은 Play 스토어 주소.
 * 앱이 설치 후 Play Install Referrer로 읽어 가입 경로로 저장한다.
 */
export function playStoreUrl(params: URLSearchParams, fallbackSource?: string): string {
  const referrer = new URLSearchParams();
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) referrer.set(key, value);
  }
  if (!referrer.has("utm_source") && fallbackSource) referrer.set("utm_source", fallbackSource);
  const ref = referrer.toString();
  return ref ? `${PLAY_STORE_URL}&referrer=${encodeURIComponent(ref)}` : PLAY_STORE_URL;
}

/** App Store Connect 앱 ID. 2026-10-11 한국 App Store 공개 페이지 확인. */
export const APP_STORE_ID = "6793575326";

export const APP_STORE_URL = APP_STORE_ID
  ? `https://apps.apple.com/kr/app/id${APP_STORE_ID}`
  : "";

/** 고객 문의 이메일 (개인정보처리방침·계정삭제 안내와 동일한 주소) */
export const SUPPORT_EMAIL = "skhyena728@gmail.com";
export const SUPPORT_MAILTO = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
  "[KidStory] 문의드립니다",
)}`;
