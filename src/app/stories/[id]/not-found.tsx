import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import "@/components/reader/reader.css";

/** 없거나 내려간 명작. 앱의 같은 상태 화면과 문구를 맞췄다. */
export default function ClassicNotFound() {
  return (
    <div className="kr-root">
      <div className="kr-cover">
        <div className="kr-cover-top">
          <Link className="kr-icon-button" href="/stories" aria-label="뒤로">
            <ArrowLeft size={24} aria-hidden="true" />
          </Link>
        </div>
        <div className="kr-grow" />
        <h1 className="kr-end-title">지금은 볼 수 없는 명작이에요</h1>
        <p className="kr-end-copy">서재에서 다른 명작 동화를 펼쳐 보세요.</p>
        <div className="kr-cover-action">
          <Link className="kr-button" href="/stories">명작 서재로</Link>
        </div>
        <div className="kr-grow" />
      </div>
    </div>
  );
}
