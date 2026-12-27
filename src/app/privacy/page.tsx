import type { Metadata } from "next";
import Link from "next/link";
import { LegalNotice, LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "개인정보처리방침 - KidStory",
  description: "KidStory 개인정보처리방침",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="개인정보처리방침"
      effectiveDate="2027년 1월 4일"
      updatedDate="2026년 12월 27일"
      current="/privacy"
    >
      <LegalNotice>
        <p>
          2026년 12월 27일에 고지한 개정 방침으로, 2027년 1월 4일부터 적용합니다. 그 전까지는{" "}
          <Link href="/privacy/2026-10-12" className="font-semibold underline underline-offset-4">이전 방침</Link>을
          적용합니다.
        </p>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          <li>가입 경로(어떤 광고·링크로 가입했는지) 수집 추가</li>
          <li>앱 이용 통계·오류 수집, 결제 정보, 자랑하기 이용 정보를 실제 처리 내용대로 안내</li>
          <li>유료 결제를 하신 경우 탈퇴 후에도 5년간 보관하는 결제 기록의 항목 안내</li>
          <li>국외 이전의 근거·연락처·보유 기간 추가, 현재 쓰지 않는 Google의 자녀 사진 분석 삭제</li>
        </ul>
      </LegalNotice>

      <section>
        <p>
          에스케이에이치(SKH)(이하 &quot;회사&quot;)는 「개인정보 보호법」 제30조에 따라 정보주체의 개인정보를
          보호하고 이와 관련한 고충을 신속하고 원활하게 처리할 수 있도록 하기 위하여 다음과 같이
          개인정보처리방침을 수립·공개합니다. 회사가 운영하는 AI 동화책 서비스 &quot;KidStory&quot;(이하
          &quot;서비스&quot;)는 만 14세 미만 아동을 대상으로 한 콘텐츠를 포함하므로, 아동의 개인정보 보호에
          특별한 주의를 기울입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">1. 개인정보의 처리 목적</h2>
        <p>
          회사는 다음의 목적을 위하여 개인정보를 처리합니다. 처리하는 개인정보는 다음의 목적 이외의
          용도로는 이용되지 않으며, 이용 목적이 변경되는 경우에는 「개인정보 보호법」 제18조에 따라 별도의
          동의를 받는 등 필요한 조치를 이행합니다.
        </p>
        <ul className="list-disc pl-6 mt-3 space-y-1">
          <li>회원 가입 및 관리: 소셜 로그인을 통한 본인 확인·식별, 가입 의사 확인, 회원자격 유지·관리, 서비스 부정이용 방지</li>
          <li>서비스 제공: 자녀 프로필 기반 AI 동화 생성, AI 삽화 생성, 음성 읽어주기(TTS) 제공, 동화 라이브러리 관리</li>
          <li>알림 제공: 동화 생성 완료 등 서비스 이용에 필요한 푸시 알림(FCM) 발송</li>
          <li>유료 서비스 제공: 크레딧 구매 확인·지급, 구독 상태 확인, 결제 취소·환불 처리, 부정 결제 방지</li>
          <li>자랑하기(회원 간 동화 공유) 운영: 게시물·댓글 표시, 신고·차단 처리</li>
          <li>서비스 개선: 서비스 이용 통계 분석, 오류·비정상 종료의 원인 파악, 품질 향상, 신규 서비스 개발</li>
          <li>가입 경로 분석: 어떤 광고·링크를 통해 가입했는지 집계하여 홍보 효과를 확인(이용자별 맞춤 광고에는 이용하지 않음)</li>
          <li>고객 지원: 문의 접수 및 처리, 공지사항 등 필수 안내사항 전달</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">2. 수집하는 개인정보의 항목 및 수집 방법</h2>
        <div className="mt-2 space-y-4">
          <div>
            <h3 className="font-semibold text-gray-800">가. 회원(법정대리인) 정보</h3>
            <ul className="list-disc pl-6 mt-1 space-y-1">
              <li>소셜 로그인(카카오, 구글, Apple) 연동 시: 소셜 계정 고유 식별자, 이메일 주소, 닉네임(프로필 이름), 프로필 이미지(제공에 동의한 경우)</li>
              <li>서비스 알림을 위한 기기 푸시 토큰(FCM Registration Token) 및 기기 구분값</li>
              <li>자랑하기 이용 시: 직접 정한 닉네임과 변경 이력, 게시한 동화와 소개글, 댓글, 좋아요·팔로우·차단·신고 내역, 보호자 확인 이력</li>
              <li>유료 결제 시: 구매 상품, 결제 일시, 스토어 거래 번호 및 구매 확인 정보, 구독 상태, 크레딧 지급·사용 내역</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">나. 자녀(동화 주인공) 정보</h3>
            <ul className="list-disc pl-6 mt-1 space-y-1">
              <li>필수: 자녀 이름(또는 애칭), 나이(또는 생년), 성별</li>
              <li>선택: 자녀 사진(AI 삽화 생성용), 관심사·선호 동화 주제</li>
              <li>캐릭터·동화를 만들 때 선택 입력: 옷 사진, 이야기 자료(가족·인형 등의 이름·설명·사진), 고치고 싶은 습관 등 이야기 요청 내용</li>
              <li>위 정보로 생성되는 정보: 캐릭터 그림, 동화 글·삽화·낭독 음성, 사진에서 읽은 외모 특징 글(2026년 12월 13일 이전에 등록한 사진에 한하며 현재는 만들지 않음)</li>
            </ul>
            <p className="mt-2 text-sm text-gray-500">
              ※ 자녀가 만 14세 미만인 경우, 위 정보는 법정대리인의 동의를 받아 법정대리인이 직접 입력·제공합니다(본 방침 제4조 참조).
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">다. 서비스 이용 과정에서 자동 생성·수집되는 정보</h3>
            <ul className="list-disc pl-6 mt-1 space-y-1">
              <li>기기 정보(OS 종류 및 버전, 기기 모델, 앱 버전), 서비스 이용 기록, 접속 로그, IP 주소</li>
              <li>앱 이용 통계: 앱 설치별 임의 식별자, 본 화면과 누른 기능, 구매한 상품 종류, 대략적 위치(국가·도시 수준)</li>
              <li>오류 정보: 오류 내용과 발생 위치, 발생 시각, 기기 정보, 회원 번호(내부 식별 번호)</li>
              <li>
                가입 경로(가입 후 1회): 앱 종류(Android·iOS), Android의 경우 Google Play가 제공하는 광고·링크 이름(출처,
                매체, 캠페인, 소재, 검색어)과 앱 설치 시각
              </li>
            </ul>
            <p className="mt-2 text-sm text-gray-500">
              ※ 앱은 광고 식별자(ADID·IDFA)와 광고 클릭 식별자를 수집하지 않습니다. 이용 통계와 오류 정보에는
              자녀의 이름·사진이나 동화 내용을 담지 않도록 하고 있습니다.
            </p>
            <p className="mt-2 text-sm text-gray-500">
              ※ 카드 번호 등 결제 수단 정보는 App Store·Google Play가 직접 처리하며 회사는 수집하지 않습니다.
            </p>
          </div>
        </div>
        <p className="mt-3">
          <span className="font-semibold text-gray-800">수집 방법:</span> 소셜 로그인 인증, 서비스 내
          자녀 온보딩 및 동화 생성 과정에서의 이용자 직접 입력, 서비스 이용 중 자동 생성.
        </p>
        <div className="mt-4">
          <h3 className="font-semibold text-gray-800">라. 처리의 법적 근거</h3>
          <ul className="list-disc pl-6 mt-1 space-y-1">
            <li>동의(「개인정보 보호법」 제15조 제1항 제1호, 제22조의2): 자녀 정보·사진·이야기 자료, 소셜 로그인으로 받는 회원 정보, 마케팅 알림</li>
            <li>계약의 이행(같은 항 제4호): 결제·크레딧 내역, 자랑하기 이용 내역, 푸시 토큰 등 요청하신 서비스를 제공하는 데 필요한 정보</li>
            <li>법령상 의무의 준수(같은 항 제2호): 결제 기록과 분쟁 처리 기록의 보존</li>
            <li>정당한 이익(같은 항 제6호): 접속 로그, 오류 정보, 앱 이용 통계, 가입 경로, 무료 혜택 중복 이용 방지 기록. 원하지 않으시면 본 방침 제12조의 개인정보 보호책임자에게 처리정지를 요구하실 수 있습니다.</li>
          </ul>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">3. 개인정보의 처리 및 보유 기간</h2>
        <p>
          회사는 법령에 따른 개인정보 보유·이용 기간 또는 정보주체로부터 개인정보 수집 시에 동의받은
          보유·이용 기간 내에서 개인정보를 처리·보유합니다.
        </p>
        <ul className="list-disc pl-6 mt-3 space-y-1">
          <li>회원 정보 및 자녀 정보: 회원 탈퇴 시까지 (탈퇴 즉시 지체 없이 파기)</li>
          <li>자녀 사진 및 생성된 동화 데이터: 회원 탈퇴 또는 이용자의 자녀 프로필·동화 삭제 시까지. 자녀 프로필을 삭제해도 이미 만든 동화는 회원의 서재에 남으며, 동화만 따로 삭제하려면 본 방침 제12조의 개인정보 보호책임자에게 요청하실 수 있습니다. 삭제한 동화는 최대 30일 보관한 뒤 파기합니다.</li>
          <li>가입 경로, 자랑하기 이용 내역: 회원 탈퇴 시까지</li>
          <li>앱 이용 통계(Google Analytics): 마지막 이용일부터 14개월 / 오류 정보(Firebase Crashlytics, Sentry): 최대 90일</li>
          <li>대금 결제 및 재화 등의 공급에 관한 기록: 거래일부터 5년 (「전자상거래 등에서의 소비자보호에 관한 법률」 제6조). 탈퇴 후 보관하는 항목은 본 방침 제9조에 적었습니다.</li>
          <li>소비자의 불만 또는 분쟁 처리에 관한 기록: 3년 (전자상거래 등에서의 소비자보호에 관한 법률)</li>
          <li>무료 혜택 중복 이용 방지 기록(소셜 계정 식별자를 알아볼 수 없게 변환한 값): 회원 탈퇴 후에도 무료 혜택 제공이 끝날 때까지</li>
          <li>서비스 이용 기록(접속 로그, IP 주소): 3개월 (통신비밀보호법)</li>
          <li>기타 관계 법령이 정한 기간이 있는 경우 해당 기간</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">4. 만 14세 미만 아동의 개인정보 처리</h2>
        <p>
          회사는 만 14세 미만 아동의 개인정보를 처리하기 위하여 「개인정보 보호법」 제22조의2에 따라
          법정대리인의 동의를 받으며, 아동의 개인정보 보호를 위해 다음 사항을 준수합니다.
        </p>
        <ul className="list-disc pl-6 mt-3 space-y-1">
          <li>만 14세 미만 아동의 자녀 프로필 등록 등 개인정보 수집 시, 법정대리인의 동의를 받은 후에만 이를 수집·이용합니다.</li>
          <li>법정대리인의 동의를 받기 위하여 아동으로부터 법정대리인의 성명·연락처 등 최소한의 정보를 수집할 수 있으며, 해당 정보는 동의 확인 목적으로만 이용합니다.</li>
          <li>법정대리인의 동의 없이 수집된 아동의 개인정보가 확인될 경우 지체 없이 파기합니다.</li>
          <li>수집된 아동의 개인정보(사진 포함)는 AI 동화·삽화 생성 및 맞춤 콘텐츠 제공 목적으로만 이용되며, 마케팅 목적으로 이용하거나 제3자에게 별도로 제공하지 않습니다.</li>
          <li>법정대리인은 언제든지 아동의 개인정보에 대한 열람, 정정, 삭제 및 처리정지를 요구할 수 있으며, 회사는 지체 없이 조치합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">5. 개인정보의 제3자 제공</h2>
        <p>
          회사는 정보주체의 개인정보를 본 방침 제1조에서 명시한 범위 내에서만 처리하며, 정보주체의 동의,
          법률의 특별한 규정 등 「개인정보 보호법」 제17조 및 제18조에 해당하는 경우에만 개인정보를
          제3자에게 제공합니다. 회사는 현재 정보주체의 개인정보를 제3자에게 제공하고 있지 않습니다. (해당
          사항 발생 시 제공받는 자·목적·항목·보유기간을 사전에 고지하고 동의를 받습니다.)
        </p>
        <p className="mt-3">
          이용자가 자랑하기에 동화를 직접 게시하면 닉네임, 소개글, 동화 전체(글·삽화·낭독)와 댓글이 다른
          회원에게 공개됩니다. 자녀의 원본 사진과 프로필은 공개되지 않지만, 동화 글과 삽화에는 자녀의 이름이나
          자녀를 닮은 그림이 들어 있을 수 있으므로 게시 전에 확인해 주시기 바랍니다. 게시는 언제든 취소할 수
          있으나, 이미 다른 사람이 저장한 사본은 회수되지 않을 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">6. 개인정보 처리업무의 위탁</h2>
        <p>회사는 원활한 서비스 제공을 위하여 아래와 같이 개인정보 처리업무를 위탁하고 있습니다.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 pr-4 font-semibold text-gray-800">수탁자</th>
                <th className="text-left py-3 font-semibold text-gray-800">위탁 업무 내용</th>
              </tr>
            </thead>
            <tbody className="text-gray-600">
              <tr className="border-b border-gray-100">
                <td className="py-3 pr-4">Oracle Corporation (Oracle Cloud Infrastructure)</td>
                <td className="py-3">
                  자녀 사진 및 동화 삽화 등 이미지 파일 저장 (국내 춘천 리전에 저장)
                </td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3 pr-4">Supabase, Inc.</td>
                <td className="py-3">
                  회원·자녀 프로필 및 동화 정보 데이터베이스 호스팅 (국내 서울 리전에 저장)
                </td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3 pr-4">Amazon Web Services, Inc.</td>
                <td className="py-3">서비스 API 서버 운영 (국내 서울 리전)</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3 pr-4">OpenAI OpCo, LLC</td>
                <td className="py-3">
                  AI 동화 원고 작성, 자녀 캐릭터·옷 바꾸기 이미지 및 동화 삽화 생성(OpenAI API)
                </td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3 pr-4">Google LLC</td>
                <td className="py-3">구글 소셜 로그인 인증</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3 pr-4">Google LLC (Google Analytics)</td>
                <td className="py-3">웹사이트 방문 통계 및 앱 이용 통계 분석</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3 pr-4">Google LLC (Firebase)</td>
                <td className="py-3">푸시 알림 발송(Firebase Cloud Messaging), 앱 오류 수집(Firebase Crashlytics)</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3 pr-4">주식회사 카카오</td>
                <td className="py-3">카카오 소셜 로그인 인증</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3 pr-4">Google LLC</td>
                <td className="py-3">동화 음성 읽어주기(TTS) 음성 생성(Google Cloud Vertex AI, Gemini API)</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3 pr-4">Functional Software, Inc. (Sentry)</td>
                <td className="py-3">서버 오류 수집 및 분석</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3">
          회사는 위탁계약 체결 시 「개인정보 보호법」 제26조에 따라 위탁업무 수행 목적 외 개인정보 처리
          금지, 기술적·관리적 보호조치, 재위탁 제한 등을 계약서에 명시하고 수탁자가 개인정보를 안전하게
          처리하는지 감독합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">7. 개인정보의 국외 이전</h2>
        <p>
          회사는 서비스 제공을 위해 아래와 같이 개인정보를 국외의 수탁자에게 이전(처리위탁)합니다. 회원 가입 시
          국외 이전에 대한 동의를 별도로 받으며, 자녀 사진·캐릭터 그림을 AI로 전송하기 전에는 앱에서 한 번 더
          동의를 받습니다(앱 설정에서 언제든 철회할 수 있습니다).
        </p>
        <ul className="list-disc pl-6 mt-3 space-y-1">
          <li>이전 근거: 가·나·다목은 정보주체의 동의(「개인정보 보호법」 제28조의8 제1항 제1호), 라·마·바목은 계약의 이행을 위한 처리위탁으로서 본 방침에 공개한 경우(같은 항 제3호)</li>
          <li>이전 방법: 해당 시점에 정보통신망을 통해 암호화하여 전송</li>
        </ul>
        <div className="mt-4 space-y-5">
          <div>
            <h3 className="font-semibold text-gray-800">가. OpenAI OpCo, LLC — 동화·그림 만들기</h3>
            <ul className="list-disc pl-6 mt-1 space-y-1">
              <li>이전받는 자의 연락처: privacy@openai.com</li>
              <li>이전 항목: 자녀 이름·나이·성별·관심사, 이야기 요청 내용, 이야기 자료(이름·설명·사진), 자녀 사진 및 이를 바탕으로 그린 캐릭터 그림, 옷 바꾸기에 고른 옷 사진, 동화 원고</li>
              <li>이전 국가: 미국</li>
              <li>이전 시점: 캐릭터 그리기·옷 바꾸기·동화 생성을 요청할 때</li>
              <li>이용 목적: AI 동화 원고 작성, 자녀 캐릭터·옷 바꾸기 이미지 및 동화 삽화 생성</li>
              <li>보유 기간: 부정 이용 감시를 위해 최대 30일 보관 후 삭제(법령상 보존이 필요한 경우 제외). OpenAI의 AI 모델 학습에는 이용되지 않습니다.</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">나. Google LLC — 동화 낭독 음성 만들기(Vertex AI, Gemini API)</h3>
            <ul className="list-disc pl-6 mt-1 space-y-1">
              <li>이전받는 자의 연락처: googlekrsupport@google.com</li>
              <li>이전 항목: 동화 본문(자녀 이름이 들어 있을 수 있음). 자녀 사진은 전송하지 않습니다.</li>
              <li>이전 국가: 미국 등 Google 데이터센터가 있는 국가</li>
              <li>이전 시점: 낭독이 포함된 동화를 생성할 때</li>
              <li>이용 목적: 동화 음성 읽어주기(TTS) 음성 생성</li>
              <li>보유 기간: 부정 이용 감시를 위해 Vertex AI 최대 90일, Gemini API 55일 보관 후 삭제. Google의 AI 모델 학습에는 이용되지 않습니다.</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">다. Google LLC — 구글 로그인</h3>
            <ul className="list-disc pl-6 mt-1 space-y-1">
              <li>이전받는 자의 연락처: googlekrsupport@google.com</li>
              <li>이전 항목: 구글 계정 식별자·이메일·이름·프로필 이미지를 확인하기 위한 로그인 인증 정보</li>
              <li>이전 국가: 미국 등 Google 데이터센터가 있는 국가</li>
              <li>이전 시점: 구글 계정으로 로그인할 때</li>
              <li>이용 목적: 본인 확인</li>
              <li>보유 기간: Google 계정에 대한 Google의 개인정보처리방침에 따름</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">라. Google LLC — 푸시 알림·앱 오류 수집(Firebase)</h3>
            <ul className="list-disc pl-6 mt-1 space-y-1">
              <li>이전받는 자의 연락처: googlekrsupport@google.com</li>
              <li>이전 항목: 기기 푸시 토큰과 알림 내용, 앱 오류 정보·기기 정보·회원 번호(내부 식별 번호)</li>
              <li>이전 국가: 미국 등 Google 데이터센터가 있는 국가</li>
              <li>이전 시점: 앱 실행, 알림 발송 또는 앱 오류가 발생할 때</li>
              <li>이용 목적: 푸시 알림 발송(Firebase Cloud Messaging), 앱 오류 분석(Firebase Crashlytics)</li>
              <li>보유 기간: 푸시 토큰은 삭제 요청 후 최대 180일, 오류 정보는 90일이 지나면 삭제 절차 시작</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">마. Google LLC — 웹사이트·앱 이용 통계(Google Analytics)</h3>
            <ul className="list-disc pl-6 mt-1 space-y-1">
              <li>이전받는 자의 연락처: googlekrsupport@google.com</li>
              <li>이전 항목: 쿠키 기반 온라인 식별자 또는 앱 설치별 임의 식별자, 기기·브라우저 정보, 방문 페이지·앱 이용 기록, 유입 경로, 대략적 위치(국가·도시 수준)</li>
              <li>이전 국가: 미국 등 Google 데이터센터가 있는 국가</li>
              <li>이전 시점: 웹사이트 방문 및 앱 이용 시</li>
              <li>이용 목적: 이용 통계 분석과 서비스 개선</li>
              <li>보유 기간: 마지막 이용일부터 14개월</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">바. Functional Software, Inc. (Sentry) — 서버 오류 수집</h3>
            <ul className="list-disc pl-6 mt-1 space-y-1">
              <li>이전받는 자의 연락처: legal@sentry.io</li>
              <li>이전 항목: 서버 오류 내용과 발생 위치·시각, 회원 번호(내부 식별 번호)</li>
              <li>이전 국가: 미국</li>
              <li>이전 시점: 서버에서 오류가 발생할 때</li>
              <li>이용 목적: 서비스 오류의 원인 파악 및 복구</li>
              <li>보유 기간: 최대 90일</li>
            </ul>
          </div>
        </div>
        <p className="mt-4">
          한편 회원·자녀 정보 데이터베이스(Supabase, 서울 리전), 서비스 API 서버(Amazon Web Services, 서울
          리전), 자녀 사진 및 동화 삽화 등 이미지 파일(Oracle Cloud Infrastructure, 춘천 리전)은 국내에서
          처리·저장되므로 국외 이전에 해당하지 않습니다.
        </p>
        <p className="mt-3 text-sm text-gray-500">
          ※ 국외 이전을 거부하는 방법과 효과: 자녀 사진 전송은 앱의 [설정 &gt; 아이 사진 AI 전송]에서 철회할 수 있으며,
          이 경우 캐릭터·옷 그리기와 새 동화 만들기를 이용할 수 없습니다. 웹사이트 이용 통계는 본 방침 제11조의 방법으로
          거부할 수 있습니다. 그 밖의 이전은 본 방침 제12조의 개인정보 보호책임자에게 거부를 요청하실 수 있으나, 서비스
          제공에 필요한 항목이므로 회원 가입이나 해당 기능의 이용이 제한될 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">8. 정보주체와 법정대리인의 권리·의무 및 행사 방법</h2>
        <p>
          정보주체(만 14세 미만 아동의 경우 그 법정대리인)는 회사에 대해 언제든지 다음의 개인정보 보호
          관련 권리를 행사할 수 있습니다.
        </p>
        <ul className="list-disc pl-6 mt-3 space-y-1">
          <li>개인정보 열람 요구</li>
          <li>오류 등이 있을 경우 정정 요구</li>
          <li>삭제 요구</li>
          <li>처리정지 요구 및 동의 철회</li>
        </ul>
        <p className="mt-3">
          권리 행사는 서비스 내 설정 메뉴, 또는 개인정보 보호책임자에게 서면·이메일(skhyena728@gmail.com)로
          요청하실 수 있으며, 회사는 이에 대해 지체 없이 조치합니다. 정보주체가 개인정보의
          오류에 대한 정정을 요청한 경우, 회사는 정정을 완료할 때까지 해당 개인정보를 이용·제공하지
          않습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">9. 개인정보의 파기 절차 및 방법</h2>
        <p>
          회사는 개인정보 보유기간의 경과, 처리목적 달성 등 개인정보가 불필요하게 되었을 때에는 지체 없이
          해당 개인정보를 파기합니다.
        </p>
        <ul className="list-disc pl-6 mt-3 space-y-1">
          <li>파기 절차: 파기 사유가 발생한 개인정보를 선정하고, 개인정보 보호책임자의 확인을 받아 파기합니다.</li>
          <li>전자적 파일 형태의 정보: 복구 및 재생이 불가능한 기술적 방법으로 영구 삭제</li>
          <li>자녀 사진 및 생성 동화: 회원 탈퇴, 자녀 프로필 삭제 또는 동화 삭제 후 보관 기간(최대 30일) 경과 시 사진·삽화·낭독 파일을 저장소에서 삭제</li>
          <li>
            법령에 따라 탈퇴 후에도 보존하는 정보: 결제 기록 — 스토어 종류와 거래 번호(구매 토큰), 상품, 등록 가격, 지급 크레딧,
            결제 일시와 상태, 탈퇴 일시, 회원 번호, 이메일(거래 당사자 확인용). 보존 근거는 「전자상거래 등에서의 소비자보호에
            관한 법률」 제6조이며, 다른 개인정보와 분리하여 보관하고 거래일부터 5년이 지나면 파기합니다.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">10. 개인정보의 안전성 확보 조치</h2>
        <p>회사는 개인정보의 안전성 확보를 위해 다음과 같은 조치를 취하고 있습니다.</p>
        <ul className="list-disc pl-6 mt-3 space-y-1">
          <li>관리적 조치: 개인정보 취급자 최소화, 관리자 계정별 접근 통제</li>
          <li>기술적 조치: 개인정보 처리시스템 접근권한 관리, 접속기록 보관, 인증 토큰(JWT) 기반 인증, 전송구간 암호화(HTTPS/TLS)</li>
          <li>물리적 조치: 클라우드 인프라 접근 통제 및 로깅</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">11. 쿠키 등 자동 수집장치의 설치·운영 및 거부</h2>
        <h3 className="font-semibold text-gray-800">가. 웹사이트</h3>
        <p className="mt-1">
          회사는 웹사이트(kidstory.skhyena.com) 이용 현황을 파악하고 서비스를 개선하기 위하여 Google
          Analytics를 사용하며, 이 과정에서 쿠키가 설치·운영됩니다.
        </p>
        <ul className="list-disc pl-6 mt-3 space-y-1">
          <li>사용 목적: 웹사이트 방문자 수·유입 경로·페이지별 이용 현황 등 통계 분석</li>
          <li>
            수집 항목: 쿠키 기반 온라인 식별자, 접속 기기 및 브라우저 정보, 방문 페이지 및 이용 기록, 유입
            경로, 대략적 위치(국가·도시 수준)
          </li>
          <li>수집 항목에는 이름·이메일 등 이용자를 직접 식별할 수 있는 정보가 포함되지 않습니다.</li>
        </ul>
        <p className="mt-3">
          <span className="font-semibold text-gray-800">거부 방법:</span> 이용자는 웹 브라우저 설정에서
          쿠키 저장을 거부하거나, Google이 제공하는{" "}
          <a
            href="https://tools.google.com/dlpage/gaoptout"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--color-primary)] underline underline-offset-4 hover:text-[var(--color-primary-dark)] transition-colors"
          >
            Google Analytics 차단 브라우저 부가기능
          </a>
          을 설치하여 수집을 거부할 수 있습니다. 쿠키 저장을 거부하더라도 웹사이트 열람에는 제한이
          없습니다.
        </p>
        <h3 className="mt-5 font-semibold text-gray-800">나. 모바일 앱</h3>
        <p className="mt-1">
          회사는 앱에서 Google Analytics for Firebase(이용 통계)와 Firebase Crashlytics(오류 수집)를 사용합니다.
          쿠키 대신 앱을 설치할 때 만들어지는 임의의 식별자를 이용합니다.
        </p>
        <ul className="list-disc pl-6 mt-3 space-y-1">
          <li>사용 목적: 화면·기능별 이용 현황 파악, 불편한 구간 개선, 앱 오류 수정</li>
          <li>
            광고 식별자 수집과 광고 개인화 신호는 꺼 두었으며, 수집한 정보를 맞춤형 광고에 이용하지 않습니다.
          </li>
          <li>가입 경로는 Google Play의 설치 정보 제공 기능(Play Install Referrer)으로 가입 후 한 번만 확인합니다.</li>
        </ul>
        <p className="mt-3">
          <span className="font-semibold text-gray-800">거부 방법:</span> 현재 앱에는 이용 통계만 따로 끄는 기능이
          없습니다. 앱을 삭제하면 수집이 중단되며, 이미 수집된 정보의 삭제나 처리정지는 본 방침 제12조의 개인정보
          보호책임자에게 요청하실 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">12. 개인정보 보호책임자</h2>
        <p>
          회사는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 개인정보 처리와 관련한 정보주체의 불만
          처리 및 피해 구제 등을 위하여 아래와 같이 개인정보 보호책임자를 지정하고 있습니다.
        </p>
        <div className="mt-3 bg-gray-50 rounded-xl p-5">
          <p className="font-semibold text-gray-800 mb-2">개인정보 보호책임자</p>
          <ul className="space-y-1 text-sm">
            <li>성명: 김기손</li>
            <li>소속: 에스케이에이치(SKH)</li>
            <li>이메일: skhyena728@gmail.com</li>
          </ul>
        </div>
        <p className="mt-3">
          정보주체는 서비스 이용 중 발생한 모든 개인정보 보호 관련 문의, 불만처리, 피해구제 등을 개인정보
          보호책임자에게 문의할 수 있으며, 회사는 지체 없이 답변 및 처리합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">13. 권익침해 구제 방법</h2>
        <p>정보주체는 아래의 기관에 개인정보 침해에 대한 피해 구제, 상담 등을 문의할 수 있습니다.</p>
        <ul className="list-disc pl-6 mt-3 space-y-1">
          <li>개인정보침해신고센터(한국인터넷진흥원): privacy.kisa.or.kr / 국번없이 118</li>
          <li>개인정보 분쟁조정위원회: kopico.go.kr / 1833-6972</li>
          <li>대검찰청 사이버수사과: spo.go.kr / 국번없이 1301</li>
          <li>경찰청 사이버수사국: ecrm.police.go.kr / 국번없이 182</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-3">14. 개인정보처리방침의 변경</h2>
        <p>
          이 개인정보처리방침은 시행일로부터 적용되며, 법령 및 방침에 따른 변경 내용의 추가, 삭제 및 정정이
          있는 경우에는 변경사항의 시행 7일 전부터 웹사이트의 본 페이지에 고지합니다. 다만, 이용자
          권리의 중요한 변경이 있는 경우에는 최소 30일 전에 고지합니다.
        </p>
        <div className="mt-4">
          <h3 className="font-semibold text-gray-800">개정 이력</h3>
          <ul className="list-disc pl-6 mt-1 space-y-1">
            <li>2026년 7월 21일: 최초 시행</li>
            <li>
              2026년 8월 15일: 웹사이트 방문 통계 분석을 위한 Google Analytics 도입에 따라 위탁 현황(제6조),
              국외 이전 현황(제7조) 및 쿠키 사용·거부 방법(제11조) 추가
            </li>
            <li>
              2026년 8월 15일: 개인정보 처리업무 위탁 현황(제6조) 및 국외 이전 현황(제7조)을 실제 처리
              환경에 맞게 정정 — 이미지 저장소(Oracle Cloud, 국내 춘천) 및 데이터베이스 호스팅(Supabase,
              국외 인도) 수탁자 정보 반영
            </li>
            <li>
              2026년 10월 9일: 데이터베이스 호스팅(Supabase)의 국내(서울) 리전 이전, 서비스 API 서버(Amazon Web
              Services, 서울) 추가, AI 동화 원고·캐릭터·삽화 생성 수탁자(OpenAI, 미국) 추가 및 Google(Gemini)
              이용 범위(사진 특징 분석·음성 생성) 정정, 사진 AI 전송 별도 동의 반영
            </li>
            <li>
              2027년 1월 4일: 가입 경로 수집 추가. 앱 이용 통계·오류 수집(Google Analytics, Firebase Crashlytics,
              Sentry), 결제 정보, 자랑하기 이용 정보, 삭제한 동화의 보관 기간 및 법정 보관 기간을 실제 처리 환경에 맞게 반영.
              처리의 법적 근거, 국외 이전의 근거·연락처·보유 기간 추가. 현재 이용하지 않는 Google의 자녀 사진 특징 분석 삭제
            </li>
          </ul>
        </div>
      </section>
    </LegalPage>
  );
}
