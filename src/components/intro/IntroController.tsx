"use client";

/**
 * Owns the introduction's life cycle: loading, readiness, playback, skip, replay, fallbacks
 * and revealing the website. The website renders underneath and never depends on the intro.
 */
import type { gsap } from "gsap";
import dynamic from "next/dynamic";
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CULTURE_AT, CULTURE_TIMING, INTRO, REVEAL_AT } from "@/animations/animationConfig";
import { applyHeroReveal, resetHeroReveal } from "@/animations/heroReveal";
import { createIntroState, type IntroState } from "@/animations/introState";
import { buildIntroTimeline } from "@/animations/introTimeline";
import { playCue, stopSound } from "@/audio/engine";
import { createConductor } from "@/audio/score";
import type { Player } from "@/cultures/player";
import { SoundToggle } from "@/components/shared/SoundToggle";
import { BRAND } from "@/data/brand";
import { hasWebGL, prefersReducedMotion } from "@/lib/device";
import { CultureSequence } from "./CultureSequence";
import { IntroContext } from "./IntroContext";
import { StageBoundary } from "./StageBoundary";
import { StaticPoster } from "./StaticPoster";
import { StudioControls } from "./StudioControls";

const storage = {
  seen() {
    try {
      return sessionStorage.getItem(INTRO.sessionKey) === "1";
    } catch {
      return false;
    }
  },
  markSeen() {
    try {
      sessionStorage.setItem(INTRO.sessionKey, "1");
    } catch {
      // Private mode: the intro simply plays again next time.
    }
  },
};

const loadStage = () => import("./IntroStage");
const IntroStage = dynamic(loadStage, { ssr: false });

/**
 * First visits fetch the intro's two bundles as soon as this module runs, without waiting for
 * hydration. A failure here is ignored: the real import reports it and the website is shown.
 */
if (
  typeof window !== "undefined" &&
  !document.documentElement.hasAttribute("data-intro-skip") &&
  !storage.seen() &&
  !prefersReducedMotion()
) {
  void loadStage().catch(() => {});
  void import("@/cultures/player").catch(() => {});
}

type Phase = "boot" | "static" | "loading" | "playing" | "leaving" | "done";

interface Run {
  id: number;
  state: IntroState;
}

declare global {
  interface Window {
    /** Present only in studio mode. */
    __tricult?: {
      seek: (seconds: number) => void;
      duration: number;
      measureSound: () => Promise<{ peak: number; cues: { sound: string; rms: number }[] }>;
    };
  }
}

export function IntroController({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>("boot");
  const [run, setRun] = useState<Run | null>(null);
  const [studio, setStudio] = useState(false);
  const [timeline, setTimeline] = useState<gsap.core.Timeline | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const cutRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<Player | null>(null);
  const stageReadyRef = useRef(false);
  const skipRef = useRef<HTMLButtonElement>(null);
  const soundRef = useRef<HTMLButtonElement>(null);

  const stopTimeline = useCallback(() => {
    timelineRef.current?.kill();
    timelineRef.current = null;
    setTimeline(null);
    resetHeroReveal();
    delete window.__tricult;
  }, []);

  /** Shows the website, at the natural end of the intro or on the way out of it. */
  const reveal = useCallback(() => {
    const hadFocus = overlayRef.current?.contains(document.activeElement);
    storage.markSeen();
    stopTimeline();
    setPhase("done");
    // The focused control is about to disappear; hand keyboard users to the page content.
    if (hadFocus) {
      requestAnimationFrame(() => document.getElementById("main")?.focus({ preventScroll: true }));
    }
  }, [stopTimeline]);

  /** Leaving early also cuts the sound; at the natural end the last chord rings on. */
  const skip = useCallback(() => {
    stopSound();
    reveal();
  }, [reveal]);

  const fail = useCallback(
    (error: unknown) => {
      console.warn("TRICULT intro unavailable, showing the website.", error);
      skip();
    },
    [skip],
  );

  const start = useCallback(
    (isStudio: boolean) => {
      stopTimeline();
      stopSound();
      document.documentElement.removeAttribute("data-intro-skip");
      stageReadyRef.current = false;
      playerRef.current = null;
      if (!isStudio && (prefersReducedMotion() || !hasWebGL())) {
        setPhase("static");
        return;
      }
      // The reveal lands on the top of the page, so playback starts there.
      window.scrollTo({ top: 0, behavior: "instant" });
      setRun((previous) => ({ id: (previous?.id ?? 0) + 1, state: createIntroState() }));
      setPhase("loading");
    },
    [stopTimeline],
  );

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      const isStudio = params.has("studio") || params.has("t");
      setStudio(isStudio);
      // A link to a section is a request for that section, not for the introduction.
      const linked = document.getElementById(window.location.hash.slice(1));
      if (!isStudio && (storage.seen() || linked)) setPhase("done");
      else start(isStudio);
      // The overlay's scroll lock can cancel the browser's own jump, so make it again.
      if (!isStudio && linked) {
        requestAnimationFrame(() =>
          requestAnimationFrame(() => linked.scrollIntoView({ behavior: "instant" })),
        );
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [start]);

  /** Starts playback once both the 3D stage and the artwork are ready. */
  const begin = useCallback(() => {
    const player = playerRef.current;
    if (!run || !player || !stageReadyRef.current || timelineRef.current) return;
    const { state } = run;
    const conduct = createConductor(playCue);
    const paint = () => {
      conduct(state.time, timelineRef.current?.isActive() ?? false);
      if (cutRef.current) cutRef.current.style.opacity = String(state.cut);
      // The 3D world is finished once the first culture covers the screen.
      const past3d = state.time > CULTURE_AT(0) + CULTURE_TIMING.transition / 2;
      if (stageRef.current) stageRef.current.style.visibility = past3d ? "hidden" : "visible";
      const revealing = state.time >= REVEAL_AT;
      if (revealing) applyHeroReveal(state.reveal);
      else resetHeroReveal();
      if (overlayRef.current)
        overlayRef.current.style.backgroundColor = revealing ? "transparent" : "";
      // Once the page's own header arrives, these would sit on top of it.
      for (const control of [skipRef.current, soundRef.current]) {
        if (control) control.style.visibility = state.reveal > 0.45 ? "hidden" : "";
      }
      try {
        player.render(state);
      } catch (error) {
        fail(error);
      }
    };
    const next = buildIntroTimeline(state, paint);
    timelineRef.current = next;
    setTimeline(next);
    setPhase("playing");

    if (studio) {
      window.__tricult = {
        seek: (seconds) => void next.pause().seek(seconds, false),
        duration: next.duration(),
        measureSound: async () => (await import("@/audio/render")).measureScore(),
      };
      const at = new URLSearchParams(window.location.search).get("t");
      if (at === null) next.play();
      else window.__tricult.seek(Number(at));
      return;
    }
    next.eventCallback("onComplete", () => {
      storage.markSeen();
      setPhase("leaving");
    });
    next.play();
  }, [run, studio, fail]);

  const onStageReady = useCallback(() => {
    stageReadyRef.current = true;
    begin();
  }, [begin]);

  const onPlayerReady = useCallback(
    (player: Player) => {
      playerRef.current = player;
      begin();
    },
    [begin],
  );

  // Never wait forever for assets.
  useEffect(() => {
    if (phase !== "loading") return;
    const timer = window.setTimeout(
      () => fail(new Error("Timed out waiting for intro assets")),
      INTRO.readyTimeoutMs,
    );
    return () => window.clearTimeout(timer);
  }, [phase, fail]);

  useEffect(() => {
    if (phase !== "leaving") return;
    const timer = window.setTimeout(reveal, INTRO.leaveMs);
    return () => window.clearTimeout(timer);
  }, [phase, reveal]);

  const open = phase !== "done";

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") skip();
    };
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, skip]);

  useEffect(() => () => void timelineRef.current?.kill(), []);

  const context = useMemo(
    () => ({
      replay() {
        window.scrollTo({ top: 0, behavior: "instant" });
        start(studio);
      },
    }),
    [start, studio],
  );

  const showStage = run && (phase === "loading" || phase === "playing" || phase === "leaving");

  return (
    <IntroContext.Provider value={context}>
      {/* Not inert while booting: without JavaScript the server's markup must stay usable. */}
      <div inert={open && phase !== "boot" && phase !== "leaving"}>{children}</div>
      {open && (
        <div
          ref={overlayRef}
          data-intro={phase}
          role="dialog"
          aria-modal="true"
          aria-label={`${BRAND.name} introduction`}
          className="intro fixed inset-0 z-50 overflow-hidden bg-cream"
          style={{
            opacity: phase === "leaving" ? 0 : 1,
            pointerEvents: phase === "leaving" ? "none" : "auto",
            transition: `opacity ${INTRO.leaveMs}ms ease`,
          }}
        >
          {phase === "static" && <StaticPoster onEnter={reveal} />}

          {showStage && (
            <StageBoundary key={run.id} onError={fail}>
              <div ref={stageRef} className="absolute inset-0">
                <IntroStage state={run.state} onReady={onStageReady} onError={fail} />
              </div>
              <CultureSequence onReady={onPlayerReady} onError={fail} />
              <div
                ref={cutRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-acid opacity-0"
              />
            </StageBoundary>
          )}

          {(phase === "boot" || phase === "loading") && (
            <p
              role="status"
              className="absolute inset-0 grid place-items-center font-display text-2xl tracking-[0.3em] text-ink uppercase motion-safe:animate-pulse"
            >
              Packing the bag
            </p>
          )}

          <div aria-hidden="true" className="grain pointer-events-none absolute inset-0" />

          {phase !== "static" && phase !== "leaving" && (
            <>
              <button
                ref={skipRef}
                type="button"
                onClick={skip}
                className="btn absolute top-4 right-4 z-30"
              >
                Skip intro
              </button>
              <SoundToggle ref={soundRef} className="absolute! top-4 left-4 z-30" />
            </>
          )}

          {studio && timeline && <StudioControls timeline={timeline} />}
        </div>
      )}
    </IntroContext.Provider>
  );
}
