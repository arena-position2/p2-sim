"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "@sim/emcn";
import { clamp } from "../shared";

export interface MotionProgressOptions {
  durationMs?: number;
  delayMs?: number;
  loop?: boolean;
  autoplay?: boolean;
  initialProgress?: number;
}

export interface MotionProgressState {
  progress: number;
  playing: boolean;
  play: () => void;
  pause: () => void;
  seek: (p: number) => void;
  reset: () => void;
  reducedMotion: boolean;
}

export interface MotionClockValue {
  progress: number;
  step: number;
  controlled: boolean;
}

const MotionClockContext = createContext<MotionClockValue | null>(null);

export function MotionClockProvider({
  progress,
  step = 0,
  children,
}: {
  progress: number;
  step?: number;
  children: ReactNode;
}) {
  return (
    <MotionClockContext.Provider value={{ progress: clamp(progress, 0, 1), step: clamp(step, 0, 1), controlled: true }}>
      {children}
    </MotionClockContext.Provider>
  );
}

export function useMotionClock(): MotionClockValue | null {
  return useContext(MotionClockContext);
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Drives a 0..1 film-clock progress value via requestAnimationFrame.
 * SSR and prefers-reduced-motion render the final frame (progress = 1).
 */
export function useMotionProgress(options: MotionProgressOptions = {}): MotionProgressState {
  const durationMs = clamp(options.durationMs ?? 2400, 100, 60000);
  const delayMs = clamp(options.delayMs ?? 0, 0, 20000);
  const loop = options.loop ?? false;
  const autoplay = options.autoplay ?? false;

  const isClient = typeof window !== "undefined" && typeof requestAnimationFrame !== "undefined";
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => (isClient ? prefersReducedMotion() : false));
  const [progress, setProgress] = useState<number>(() => {
    if (!isClient || prefersReducedMotion()) return 1;
    if (options.initialProgress !== undefined) return clamp(options.initialProgress, 0, 1);
    return autoplay ? 0 : 1;
  });
  const [playing, setPlaying] = useState<boolean>(() => isClient && autoplay && !prefersReducedMotion());

  const progressRef = useRef(progress);
  progressRef.current = progress;
  const delayPendingRef = useRef(autoplay && delayMs > 0);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      const reduced = mq.matches;
      setReducedMotion(reduced);
      if (reduced) {
        setPlaying(false);
        setProgress(1);
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!playing || reducedMotion || typeof requestAnimationFrame === "undefined") return;

    let rafId = 0;
    let lastNow = performance.now();
    let remainingDelay = delayPendingRef.current ? delayMs : 0;
    delayPendingRef.current = false;

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(100, now - lastNow));
      lastNow = now;

      if (typeof document !== "undefined" && document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (remainingDelay > 0) {
        remainingDelay -= dt;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const next = progressRef.current + dt / durationMs;
      if (next >= 1) {
        if (loop) {
          const wrapped = next % 1;
          progressRef.current = wrapped;
          setProgress(wrapped);
          rafId = requestAnimationFrame(tick);
        } else {
          progressRef.current = 1;
          setProgress(1);
          setPlaying(false);
        }
        return;
      }

      progressRef.current = next;
      setProgress(next);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, reducedMotion, durationMs, delayMs, loop]);

  const play = useCallback(() => {
    if (reducedMotion) {
      setProgress(1);
      setPlaying(false);
      return;
    }
    if (progressRef.current >= 0.999) {
      progressRef.current = 0;
      setProgress(0);
    }
    setPlaying(true);
  }, [reducedMotion]);

  const pause = useCallback(() => {
    setPlaying(false);
  }, []);

  const seek = useCallback((p: number) => {
    const clamped = clamp(p, 0, 1);
    progressRef.current = clamped;
    setProgress(clamped);
  }, []);

  const reset = useCallback(() => {
    setPlaying(false);
    progressRef.current = 0;
    setProgress(0);
  }, []);

  return { progress, playing, play, pause, seek, reset, reducedMotion };
}

export interface MotionControlsProps {
  progress: number;
  playing: boolean;
  onPlay: () => void;
  onPause: () => void;
  onSeek: (p: number) => void;
  onReset?: () => void;
  label?: string;
  className?: string;
  compact?: boolean;
}

/** Compact transport bar (play/pause, scrubber, percentage) for standalone motion atoms. */
export function MotionControls({
  progress,
  playing,
  onPlay,
  onPause,
  onSeek,
  onReset,
  label = "Animation progress",
  className,
  compact = false,
}: MotionControlsProps) {
  const pct = Math.round(clamp(progress, 0, 1) * 100);
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]",
        compact ? "px-2 py-1" : "px-3 py-1.5",
        className,
      )}
    >
      <button
        type="button"
        onClick={playing ? onPause : onPlay}
        aria-label={playing ? "Pause animation" : "Play animation"}
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[var(--aurora-selected)] text-[var(--aurora-accent)] transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
      >
        {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
      </button>
      {onReset ? (
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset animation"
          className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--aurora-text3)] transition-colors hover:bg-[var(--aurora-inset)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
        >
          <RotateCcw className="size-3" />
        </button>
      ) : null}
      <input
        type="range"
        min={0}
        max={1000}
        step={1}
        value={Math.round(clamp(progress, 0, 1) * 1000)}
        aria-label={label}
        onChange={(e) => {
          onPause();
          onSeek(Number(e.target.value) / 1000);
        }}
        className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[var(--aurora-accent)]"
      />
      <span className="w-9 shrink-0 text-right font-mono text-[11px] tabular-nums text-[var(--aurora-text3)]">{pct}%</span>
    </div>
  );
}

/** Returns inline CSS custom properties `--p` and `--s` for CSS-driven motion atoms. */
export function motionVars(progress: number, step = 0): CSSProperties {
  return {
    "--p": clamp(progress, 0, 1),
    "--s": clamp(step, 0, 1),
  } as CSSProperties;
}

export const MOTION_FONT_FAMILIES: Record<string, string> = {
  sans: "var(--font-sans, system-ui, -apple-system, sans-serif)",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)",
  display: "var(--font-sans, system-ui, -apple-system, sans-serif)",
};

export function motionFontFamily(font: string): string {
  return MOTION_FONT_FAMILIES[font.toLowerCase()] ?? MOTION_FONT_FAMILIES.sans;
}
