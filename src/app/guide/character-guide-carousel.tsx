"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, ImagePlus, Sparkles, X } from "lucide-react";

const steps = [
  { title: "사진 확인", description: "정면 사진 한 장을 등록하고 사진 사용 안내를 확인한 뒤 그리기를 시작해요." },
  { title: "캐릭터 생성", description: "앱에 ‘그리는 중이에요’가 표시돼요. 화면을 나갔다 돌아와도 작업은 계속돼요." },
  { title: "결과 확인", description: "완성된 수채화 캐릭터를 보고 ‘이 모습으로 정하기’를 눌러요." },
  { title: "대표 캐릭터 확정", description: "‘대표’가 붙으면 ‘이 캐릭터로 동화 만들기’로 이어갈 수 있어요." },
];

const sourcePhoto = "/images/landing/harin-photo-example-v3.webp";
const character = "/images/landing/jieun-character.webp";
const finalScreen = "/images/landing/screens/iphone_character_select.webp";

export function CharacterGuideCarousel() {
  const viewport = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  function goTo(index: number) {
    const rail = viewport.current;
    const item = rail?.children.item(index);
    if (!rail || !item) return;
    const offset = item.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft;
    rail.scrollTo({ left: offset });
  }

  function syncPosition() {
    const rail = viewport.current;
    if (!rail || !rail.clientWidth) return;
    const selected = Math.min(steps.length - 1, Math.max(0, Math.round(rail.scrollLeft / rail.clientWidth)));
    setActive(selected);
  }

  return (
    <section className="character-carousel" aria-label="캐릭터 만들기 화면 가이드">
      <div className="character-carousel-toolbar">
        <span>{active + 1} / {steps.length}</span>
        <div className="character-carousel-arrows">
          <button type="button" aria-label="이전 캐릭터 단계" aria-controls="character-guide-slides" disabled={active === 0} onClick={() => goTo(active - 1)}><ChevronLeft size={19} aria-hidden="true" /></button>
          <button type="button" aria-label="다음 캐릭터 단계" aria-controls="character-guide-slides" disabled={active === steps.length - 1} onClick={() => goTo(active + 1)}><ChevronRight size={19} aria-hidden="true" /></button>
        </div>
      </div>

      <ol ref={viewport} onScroll={syncPosition} id="character-guide-slides" className="character-carousel-slides" aria-label="가로로 넘겨 보는 네 단계" tabIndex={0}>
        <li>
          <div className="character-screen character-screen--form">
            <header><strong>새로운 모습 만들기</strong><X size={18} aria-hidden="true" /></header>
            <p className="character-screen-subtitle">아이 사진 한 장으로 동화 속 모습을 새로 그려요.</p>
            <div className="character-equation">
              <div><Image src={sourcePhoto} alt="AI로 만든 실사 스타일 예시 사진" width={1000} height={1333} sizes="106px" /><span>하린 사진</span></div>
              <ArrowRight size={18} aria-hidden="true" />
              <div><div className="character-equation-result"><Sparkles size={24} aria-hidden="true" /></div><span>동화 속 모습</span></div>
            </div>
            <span className="character-photo-action"><ImagePlus size={14} aria-hidden="true" />다른 사진으로 바꾸기</span>
            <span className="character-option">따뜻한 수채화 · 얼굴, 전신, 표정 9컷</span>
            <div className="character-consent"><Check size={15} aria-hidden="true" /><span>캐릭터·동화 그림용 사진 OpenAI 전송에 동의해요.</span></div>
            <div className="character-screen-action">캐릭터 그리기</div>
          </div>
        </li>
        <li>
          <div className="character-screen">
            <header><ArrowLeft size={17} aria-hidden="true" /><strong>동화 속 우리 아이</strong></header>
            <div className="character-screen-preview character-screen-preview--pending">
              <Sparkles size={28} aria-hidden="true" />
              <strong>그리는 중이에요</strong>
              <span>몇 분 걸려요. 나갔다 와도 돼요.</span>
            </div>
            <div className="character-screen-action character-screen-action--muted">그리는 중이에요</div>
          </div>
        </li>
        <li>
          <div className="character-screen">
            <header><ArrowLeft size={17} aria-hidden="true" /><strong>동화 속 우리 아이</strong></header>
            <div className="character-screen-preview character-screen-preview--art">
              <Image src={character} alt="위 실사 스타일 예시 사진을 참고해 만든 수채화 캐릭터 예시" width={1024} height={1536} sizes="238px" />
            </div>
            <div className="character-screen-action">이 모습으로 정하기</div>
          </div>
        </li>
        <li>
          <div className="character-screen character-screen--capture">
            <Image src={finalScreen} alt="대표로 확정된 캐릭터와 ‘이 캐릭터로 동화 만들기’ 버튼이 있는 실제 KidStory 화면" width={720} height={1561} sizes="250px" />
          </div>
        </li>
      </ol>

      <div className="character-carousel-detail" aria-live="polite">
        <span>{active === steps.length - 1 ? "실제 앱 캡처" : "앱 코드 기준 화면 구성도"}</span>
        <h4>{steps[active].title}</h4>
        <p>{steps[active].description}</p>
      </div>
      <div className="character-carousel-pages" aria-label="캐릭터 단계 선택">
        {steps.map(({ title }, i) => (
          <button type="button" key={title} aria-label={`${i + 1}단계 ${title}`} aria-current={active === i ? "step" : undefined} aria-controls="character-guide-slides" onClick={() => goTo(i)}><span /></button>
        ))}
      </div>
    </section>
  );
}
