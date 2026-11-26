"use client";

/** Scenes 04 onward. The artwork is a separate chunk, fetched only while the intro runs. */
import { useEffect, useRef } from "react";
import type { Player } from "@/cultures/player";
import { CANVAS_FONTS } from "@/lib/fonts";

interface Props {
  onReady: (player: Player) => void;
  onError: (error: unknown) => void;
}

export function CultureSequence({ onReady, onError }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const callbacks = useRef({ onReady, onError });

  useEffect(() => {
    callbacks.current = { onReady, onError };
  }, [onReady, onError]);

  useEffect(() => {
    let cancelled = false;
    let player: Player | null = null;
    import("@/cultures/player")
      .then(({ createPlayer }) => createPlayer(canvasRef.current!, CANVAS_FONTS))
      .then((created) => {
        if (cancelled) return created.dispose();
        player = created;
        callbacks.current.onReady(created);
      })
      .catch((error: unknown) => {
        if (!cancelled) callbacks.current.onError(error);
      });
    return () => {
      cancelled = true;
      player?.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="culture-canvas"
      className="pointer-events-none invisible absolute inset-0 h-full w-full"
    />
  );
}
