"use client";

import { useEffect, useState } from "react";
import { MotionStyles, pick, text, type AtomProps } from "../shared";

function formatClock(now: Date, format: string, timezone: string): string {
  const hour12 = format.toLowerCase() === "12h";
  const opts: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12,
  };
  if (timezone) {
    try {
      return new Intl.DateTimeFormat(hour12 ? "en-US" : "en-GB", {
        ...opts,
        timeZone: timezone,
      }).format(now);
    } catch {
      // Invalid or display-only timezone label; fall back to local time.
    }
  }
  return new Intl.DateTimeFormat(hour12 ? "en-US" : "en-GB", opts).format(now);
}

export default function LiveClock({ props }: AtomProps<"live_clock">) {
  const label = pick(props, "label", "title");
  const format = text(props.format, "24h").trim().toLowerCase();
  const timezone = text(props.timezone).trim();
  const [timeText, setTimeText] = useState("--:--:--");

  useEffect(() => {
    const update = () => setTimeText(formatClock(new Date(), format, timezone));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [format, timezone]);

  return (
    <div
      data-a2ui-motion
      className="inline-flex min-w-0 max-w-full flex-col items-center rounded-2xl border border-slate-800 bg-[#0b1120] px-7 py-5 text-center shadow-[var(--aurora-shadow)]"
    >
      <MotionStyles />
      <div className="mb-2 flex items-center gap-2">
        <span
          aria-hidden
          className="size-2 rounded-full bg-cyan-400"
          style={{ animation: "a2ui-pulse 1.8s ease-in-out infinite" }}
        />
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
          {label || "Live Clock"}
        </span>
      </div>
      <time
        aria-live="off"
        className="font-mono text-[clamp(1.85rem,5vw,2.75rem)] font-extrabold leading-none tracking-[0.06em] text-cyan-300 tabular-nums"
      >
        {timeText}
      </time>
      {timezone ? (
        <div className="mt-2 rounded-full border border-slate-800 bg-slate-900/80 px-2.5 py-0.5 font-mono text-[11px] text-slate-400">
          {timezone}
        </div>
      ) : null}
    </div>
  );
}
