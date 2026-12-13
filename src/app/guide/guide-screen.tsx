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
