"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyStoryExample({ text }: { text: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copyExample() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="guide-copy-action">
      <button type="button" onClick={copyExample}>
        {status === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {status === "copied" ? "복사했어요" : "예시 문장 복사"}
      </button>
      <span role="status">
        {status === "copied" ? "예시를 클립보드에 복사했습니다." : status === "failed" ? "위 문장을 선택해 복사해 주세요." : ""}
      </span>
    </div>
  );
}
