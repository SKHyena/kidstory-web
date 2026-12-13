import Image from "next/image";
import { ArrowLeft, Pencil } from "lucide-react";
import type { ReactNode } from "react";

const appStages = ["주인공", "이야기 설정", "원고 확인", "그림 만들기"];
const fullTitles = ["", "새로운 동화 만들기", "이야기 확인·수정", "그림 만들기"];

export function GuideAppDiagram({ step, children, action, title }: {
  step: 1 | 2 | 3;
  children: ReactNode;
  action: string;
  title?: string;
}) {
  return (
    <figure className="guide-screen">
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
      <figcaption>앱 코드 기준 화면 구성도</figcaption>
    </figure>
  );
}

export function GuideStorySettings() {
  return (
    <GuideAppDiagram step={1} action="이야기 원고 만들기">
      <div className="guide-diagram-character">
        <Image src="/images/landing/jieun-character.webp" alt="" width={38} height={38} />
        <div><strong>하린이의 이야기</strong><small>어떤 이야기를 만들까요?</small></div>
      </div>
      <div className="guide-diagram-card">
        <strong>동화 주제</strong>
        <ul className="guide-diagram-pills"><li>공룡</li><li>숲</li><li>가족</li></ul>
        <span className="guide-diagram-field">또 좋아하는 게 있나요?</span>
      </div>
      <div className="guide-diagram-card">
        <strong>이야기 길이</strong>
        <ul className="guide-diagram-pills"><li className="selected">5쪽</li><li>6쪽</li><li>7쪽</li><li>8쪽</li></ul>
      </div>
      <div className="guide-diagram-card">
        <strong>이야기 더 꾸미기</strong>
        <ul className="guide-diagram-options"><li>습관 고치기</li><li>함께할 친구와 물건</li><li>바라는 점</li></ul>
      </div>
    </GuideAppDiagram>
  );
}

export function GuideManuscript() {
  return (
    <GuideAppDiagram step={2} action="이 원고로 다음 단계">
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

export function GuideIllustration() {
  return (
    <GuideAppDiagram step={3} action="그림 만들기 시작 · 150">
      <div className="guide-diagram-card">
        <strong>하린이와 아기 공룡의 발자국</strong>
        <small>원고 다시 보기</small>
      </div>
      <strong className="guide-diagram-book-title">어떤 책으로 만들까요?</strong>
      <div className="guide-diagram-books">
        <div className="guide-diagram-card selected">
          <Image src="/images/guide/book-type-picture.webp" alt="" width={78} height={75} />
          <strong>그림책</strong><small>수채화 삽화</small><b>150 크레딧</b>
        </div>
        <div className="guide-diagram-card">
          <Image src="/images/guide/book-type-audio.webp" alt="" width={78} height={75} />
          <strong>낭독 그림책</strong><small>고화질 삽화와 낭독</small><b>250 크레딧</b>
        </div>
      </div>
      <ul className="guide-diagram-options guide-diagram-notices">
        <li>그리기 시작하면 원고는 고칠 수 없어요</li>
        <li>완성되면 알림으로 알려 드려요</li>
      </ul>
    </GuideAppDiagram>
  );
}
