"use client";

import { ExternalLink, Volume2 } from "lucide-react";
import { AtomIcon } from "../shared/icon";
import {
  pick,
  safeUrl,
  text,
  type AtomProps,
} from "../shared";

export default function AudioLink({ props, emit }: AtomProps<"audio_link">) {
  const raw = props as Record<string, unknown>;
  const url = safeUrl(raw.audio_url ?? raw.url ?? raw.href);
  const label = pick(raw, "label", "title", "name") || "Audio file";
  const iconType = text(props.icon_type);

  const iconEl = iconType ? (
    <AtomIcon name={iconType} size={16} className="text-[var(--aurora-accent)]" />
  ) : (
    <Volume2 aria-hidden className="size-4 shrink-0 text-[var(--aurora-accent)]" />
  );

  const classes =
    "inline-flex max-w-full cursor-pointer items-center gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-2 text-[13px] font-medium text-[var(--aurora-text)] transition-colors hover:border-[var(--aurora-accent)]/40 hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]";

  if (url && url !== "#") {
    const external = /^https:/i.test(url);
    return (
      <a
        href={url}
        className={classes}
        onClick={() => emit("press")}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {iconEl}
        <span className="truncate">{label}</span>
        {external ? <ExternalLink aria-hidden className="size-3.5 shrink-0 text-[var(--aurora-text3)]" /> : null}
      </a>
    );
  }

  return (
    <button type="button" className={classes} onClick={() => emit("press")}>
      {iconEl}
      <span className="truncate">{label}</span>
    </button>
  );
}
