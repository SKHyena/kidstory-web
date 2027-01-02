import { BUSINESS_NUMBER, COMPANY_NAME, REPRESENTATIVE } from "@/lib/company";

/**
 * 푸터 하단 사업자 표기. 광고 매체 심사가 요구하는 상호·대표자·사업자등록번호를 모두 담는다.
 * 마지막 줄은 스토어 배지를 쓰는 데 따른 상표 고지다(사이트에 한 번).
 */
export function FooterLegal() {
  return (
    <span className="footer-legal">
      {COMPANY_NAME} · 대표 {REPRESENTATIVE} · 사업자등록번호 {BUSINESS_NUMBER}
      <br />© 2026 {COMPANY_NAME}. All rights reserved.
      <br />Apple 및 Apple 로고는 미국과 그 밖의 나라에 등록된 Apple Inc.의 상표입니다. Google Play 및 Google Play 로고는 Google LLC의 상표입니다.
    </span>
  );
}
