import Image from "next/image";
import { ArrowLeft, Pencil } from "lucide-react";
import type { ReactNode } from "react";
import { CREDIT_RATES } from "@/lib/pricing";

/*
 * 앱 화면을 옮겨 그린 설명용 구성도. 실제 캡처가 없는 화면에만 쓰고, 설명에는 '구성도'라고 적는다.
 * 버튼 이름과 문구는 출시한 앱(kidstory-flutter)의 화면과 같아야 한다. 앱이 바뀌면 여기도 고친다.
 */
const appStages = ["주인공", "이야기 설정", "원고 확인", "그림 만들기"];
const fullTitles = ["", "새로운 동화 만들기", "이야기 확인·수정", "그림 만들기"];

export function GuideAppDiagram({ step, children, action, title, caption = "앱 화면을 옮겨 그린 구성도예요." }: {
  step: 1 | 2 | 3;
  children: ReactNode;
  action: string;
  title?: string;
  caption?: string;
}) {
  return (
    <figure className="guide-shot">
      <div className="guide-diagram">
        <div className="guide-diagram-title"><ArrowLeft size={17} aria-hidden="true" />{title ?? fullTitles[step]}</div>
        {!title && <ol className="guide-diagram-progress" aria-label="앱의 동화 만들기 단계">
          {appStages.map((stage, i) => (
            <li key={stage} aria-current={i === step ? "step" : undefined} className={i < step ? "complete" : undefined}>
              <span aria-hidden="true">{i < step ? "✓" : i + 1}</span>{stage}
            </li>
          ))}
        </ol>}
        <div className="guide-diagram-body">{children}</div>
        <div className="guide-diagram-footer"><span>{action}</span></div>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** 이야기 확인·수정: 제목과 쪽별 글을 고치는 화면. */
export function GuideManuscript() {
  return (
    <GuideAppDiagram step={2} action="이 원고로 다음 단계" caption="이야기 확인·수정 화면 구성도. 연필을 누르면 그 자리에서 고쳐요.">
      <div className="guide-diagram-card">
        <div className="guide-diagram-card-line"><strong>동화 제목</strong><Pencil size={14} aria-hidden="true" /></div>
        <b>하린이와 아기 공룡의 발자국</b>
        <small>제목과 글을 눌러 직접 고칠 수 있어요.</small>
      </div>
      <div className="guide-diagram-actions">
        <div><strong>다시 쓰기</strong><small>3번 남음</small></div>
      </div>
      <div className="guide-diagram-card guide-diagram-edit">
        <div className="guide-diagram-card-line"><strong>1 페이지</strong><Pencil size={14} aria-hidden="true" /></div>
        <p>하린이는 아기 공룡의 눈을 바라보고 조용히 인사했어요.</p>
      </div>
      <div className="guide-diagram-card">
        <div className="guide-diagram-card-line"><strong>2 페이지</strong><Pencil size={14} aria-hidden="true" /></div>
        <p>둘은 조그만 발자국과 커다란 발자국을 따라 숲길을 걸었어요.</p>
      </div>
      <div className="guide-diagram-save">수정 내용 저장</div>
    </GuideAppDiagram>
  );
}

/** 그림 만들기: 책 종류를 고르고 크레딧을 확인하는 화면. */
export function GuideIllustration() {
  const pages = 5;
  return (
    <GuideAppDiagram step={3} action={`그림 만들기 시작 · ${pages * CREDIT_RATES.normal}`} caption="그림 만들기 화면 구성도. 버튼에 쓸 크레딧이 보여요.">
      <div className="guide-diagram-card">
        <strong>하린이와 아기 공룡의 발자국</strong>
        <small>{pages}쪽 · 원고 다시 보기</small>
      </div>
      <strong className="guide-diagram-book-title">어떤 책으로 만들까요?</strong>
      <div className="guide-diagram-books">
        <div className="guide-diagram-card selected">
          <Image src="/images/guide/book-type-picture.webp" alt="" width={78} height={75} />
          <strong>그림책</strong><small>캐릭터 그림체 삽화</small><b>{pages * CREDIT_RATES.normal} 크레딧</b>
        </div>
        <div className="guide-diagram-card">
          <Image src="/images/guide/book-type-audio.webp" alt="" width={78} height={75} />
          <strong>낭독 그림책</strong><small>고화질 삽화 · 목소리로 읽어 줘요</small><b>{pages * CREDIT_RATES.premium} 크레딧</b>
        </div>
      </div>
      <ul className="guide-diagram-options guide-diagram-notices">
        <li>그리기 시작하면 원고는 고칠 수 없어요</li>
        <li>몇 분 걸려요 · 나가도 계속 그려요</li>
        <li>완성되면 알림으로 알려 드려요</li>
      </ul>
    </GuideAppDiagram>
  );
}
