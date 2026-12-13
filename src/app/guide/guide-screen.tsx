import Image from "next/image";

export function GuideScreen({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <figure className="guide-screen">
      <div className="guide-screen-frame">
        <Image src={src} alt={alt} width={780} height={1688} sizes="(max-width: 760px) 78vw, 306px" />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function HabitSettingsScreen() {
  return (
    <figure className="guide-screen">
      <div className="guide-screen-frame">
        <Image
          src="/images/guide/habit-settings-app.jpg"
          alt="실제 KidStory 앱에서 이야기 더 꾸미기 아래 습관 고치기를 펼친 화면. 여섯 가지 습관과 직접 쓰기 칸이 보인다."
          width={590}
          height={1198}
          sizes="(max-width: 760px) 78vw, 306px"
        />
      </div>
      <figcaption>실제 KidStory 앱 · 습관 고치기를 펼친 화면</figcaption>
    </figure>
  );
}
