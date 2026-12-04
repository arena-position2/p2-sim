"use client";

import { Bell } from "lucide-react";
import { color, text, type AtomProps } from "../shared";

export default function NotificationBadge({ props, emit }: AtomProps<"notification_badge">) {
  const badgeText = text(props.text);
  const badgeColor = color(props.color, "#ef4444");

  return (
    <div className="inline-flex">
      <button
        type="button"
        onClick={() => emit("press")}
        aria-label={badgeText ? `Notifications: ${badgeText}` : "Notifications"}
        className="relative inline-flex size-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] transition-colors hover:border-[var(--aurora-line2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
      >
        <Bell aria-hidden className="size-5" />
        {badgeText ? (
          <span
            className="absolute -right-1.5 -top-1.5 inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none text-white ring-2 ring-[var(--aurora-card)]"
            style={{ background: badgeColor }}
          >
            {badgeText}
          </span>
        ) : null}
      </button>
    </div>
  );
}
