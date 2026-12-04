"use client";

import { AlertCircle, AlertTriangle, CheckCircle2, Info, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { animation, MotionStyles, pick, rec, Rich, TONE, toneOf, type AtomProps, type Tone } from "../shared";

const ICONS: Record<Tone, typeof Info> = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
  accent: Info,
  neutral: Info,
};

export default function ToastNotification({ props }: AtomProps<"toast_notification">) {
  const raw = rec(props);
  const rawTitle = pick(raw, "title", "label", "name");
  const rawMessage = pick(raw, "message", "text", "content", "description");
  const title = rawTitle || (!rawMessage ? "Changes saved" : "");
  const message = rawMessage || (!rawTitle ? "Your updates have been applied successfully." : "");

  const tone = toneOf(props.variant ?? raw.level ?? raw.status, "success");
  const palette = TONE[tone];
  const Icon = ICONS[tone];

  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return (
      <div className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[var(--aurora-line2)] px-3 py-2 text-[12px] text-[var(--aurora-text3)]">
        <span>Notification dismissed</span>
        <button
          type="button"
          onClick={() => setDismissed(false)}
          className="inline-flex cursor-pointer items-center gap-1 font-medium text-[var(--aurora-accent)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
        >
          <RotateCcw aria-hidden className="size-3" />
          Show
        </button>
      </div>
    );
  }

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      data-a2ui-motion
      className={`aurora-g flex min-w-0 items-start gap-3 !rounded-2xl border p-3.5 sm:p-4 ${palette.border}`}
      style={{ animation: animation("a2ui-fade-up", 320, 0) }}
    >
      <MotionStyles />
      <span
        aria-hidden
        className={`mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full ${palette.bg} ${palette.text}`}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        {title ? <div className="text-[14px] font-semibold text-[var(--aurora-text)]">{title}</div> : null}
        {message ? <Rich value={message} className="mt-0.5 text-[13px] text-[var(--aurora-text2)]" /> : null}
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => setDismissed(true)}
        className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--aurora-text3)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
