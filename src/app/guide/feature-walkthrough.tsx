import type { ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { AndroidDownload } from "@/components/landing/android-download";
import { AppStoreDownload } from "@/components/landing/app-store-download";

export function FeatureWalkthrough({ title, description, links, children }: {
  title: string;
  description: string;
  links: readonly (readonly [id: string, label: string])[];
  children: ReactNode;
}) {
  return (
    <section className="guide-steps" id="making-a-book" aria-labelledby="guide-steps-title">
      <div className="guide-shell">
        <header className="guide-section-heading">
          <h2 id="guide-steps-title">{title}</h2>
          <p>{description}</p>
        </header>
        <nav className="guide-flow-nav" aria-labelledby="guide-steps-title">
          {links.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav>
        <ol className="guide-flow">{children}</ol>
      </div>
    </section>
  );
}

export function FeatureStep({ id, number, title, visual, children }: {
  id: string;
  number: number;
  title: string;
  visual: ReactNode;
  children: ReactNode;
}) {
  return (
    <li id={id}>
      <div className="guide-flow-copy">
        <span className="guide-step-number" aria-hidden="true">{number}</span>
        <h3>{title}</h3>
        {children}
      </div>
      {visual}
    </li>
  );
}

export function GuideDownload({ title }: { title: string }) {
  return (
    <section className="guide-shell guide-cta guide-cta--feature" id="story-download" aria-labelledby="story-download-title">
      <div className="guide-cta-inner">
        <div className="guide-cta-copy">
          <h2 id="story-download-title">{title}</h2>
          <div className="guide-store-links">
            <AppStoreDownload><span><small>iPhone · iPad</small>App Store</span><ArrowUpRight size={17} aria-hidden="true" /></AppStoreDownload>
            <AndroidDownload />
          </div>
          <p>명작 동화 무료 읽기 · 맞춤 동화 제작은 크레딧 사용</p>
        </div>
        <Image src="/images/landing/download-cards.webp" alt="" width={1440} height={864} sizes="(max-width: 760px) 90vw, 580px" />
      </div>
    </section>
  );
}
