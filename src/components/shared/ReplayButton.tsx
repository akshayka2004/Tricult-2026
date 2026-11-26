"use client";

import { useIntro } from "@/components/intro/IntroContext";

export function ReplayButton({ className = "btn" }: { className?: string }) {
  const { replay } = useIntro();
  return (
    <button type="button" className={className} onClick={replay}>
      Replay intro
    </button>
  );
}
