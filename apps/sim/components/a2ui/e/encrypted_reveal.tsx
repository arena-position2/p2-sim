"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { AtomCard, clamp, color, hash, length, num, pick, rec, text, type AtomProps } from "../shared";

const CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*!?";
const WEIGHTS = new Set(["300", "400", "500", "600", "700", "800", "900", "normal", "bold"]);
const SPEED_MS: Record<string, number> = { slow: 2400, normal: 1400, fast: 750 };

function parseDelayMs(value: unknown): number {
  const raw = text(value).trim().toLowerCase();
  if (!raw) return 0;
  const n = num(raw, 0);
  if (raw.endsWith("ms")) return clamp(n, 0, 5000);
  return clamp(n * 1000, 0, 5000);
}

function deterministicChar(seed: number, step: number, idx: number): string {
  return CHARSET[(seed + step * 17 + idx * 31) % CHARSET.length];
}

export default function EncryptedReveal({ props, emit }: AtomProps<"encrypted_reveal">) {
  const raw = rec(props);
  const target = text(props.text) || pick(raw, "content", "label");
  const title = text(raw.title);
  const size = length(props.size, "24px");
  const rawWeight = text(props.weight, "700").trim();
  const weight = WEIGHTS.has(rawWeight) ? rawWeight : "700";
  const finalColor = props.color ? color(props.color) : "var(--aurora-text)";
  const scrambleColor = color(props.scramble_color, "#38bdf8");
  const speed = text(props.speed, "normal").toLowerCase();
  const totalDurationMs = SPEED_MS[speed] ?? SPEED_MS.normal;
  const delayMs = parseDelayMs(props.delay);
  const frames = clamp(Math.round(num(props.frames, 8)), 3, 24);
  const rawBg = text(props.background).trim();
  const bg = rawBg && rawBg.toLowerCase() !== "transparent" ? color(rawBg, "var(--aurora-inset)") : undefined;

  const [run, setRun] = useState(0);
  const [lockedCount, setLockedCount] = useState(target.length);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!target) {
      setLockedCount(0);
      return;
    }
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setLockedCount(target.length);
      return;
    }

    setLockedCount(0);
    setStep(0);

    let intervalId: number | undefined;
    const totalTicks = Math.max(frames, Math.min(target.length * 2, 48));
    const tickMs = Math.max(24, Math.round(totalDurationMs / totalTicks));
    let currentTick = 0;

    const timeoutId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        currentTick += 1;
        setStep(currentTick);
        const nextLocked = Math.floor((currentTick / totalTicks) * target.length);
        setLockedCount(nextLocked);
        if (currentTick >= totalTicks) {
          setLockedCount(target.length);
          if (intervalId !== undefined) window.clearInterval(intervalId);
        }
      }, tickMs);
    }, delayMs);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [target, frames, totalDurationMs, delayMs, run]);

  if (!target) return null;

  const seed = hash(target) + run * 13;
  const revealed = target.slice(0, lockedCount);
  const scrambled = target
    .slice(lockedCount)
    .split("")
    .map((ch, idx) => (ch === " " ? " " : deterministicChar(seed, step, idx + lockedCount)))
    .join("");

  return (
    <AtomCard
      eyebrow={title || undefined}
      style={bg ? { background: bg } : undefined}
      actions={
        <button
          type="button"
          onClick={() => {
            setRun((n) => n + 1);
            emit("press");
          }}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 text-[11px] font-medium text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
        >
          <RotateCcw className="size-3" />
          Decrypt
        </button>
      }
    >
      <div
        role="status"
        aria-label={target}
        onClick={() => {
          setRun((n) => n + 1);
          emit("press");
        }}
        className="cursor-pointer break-words font-mono leading-snug tracking-[0.03em]"
        style={{ fontSize: size, fontWeight: weight }}
      >
        <span style={{ color: finalColor }}>{revealed}</span>
        {scrambled ? (
          <span aria-hidden style={{ color: scrambleColor }}>
            {scrambled}
          </span>
        ) : null}
      </div>
    </AtomCard>
  );
}
