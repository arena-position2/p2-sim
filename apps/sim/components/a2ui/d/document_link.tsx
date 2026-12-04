"use client";

import { ExternalLink, FileText } from "lucide-react";
import { AtomIcon } from "../shared/icon";
import { EmptyNote, Pill, safeUrl, text, type AtomProps, type Rec } from "../shared";

const FILE_EXT = /\.([a-z0-9]{2,5})(?:[?#]|$)/i;

export default function DocumentLink({ props, emit }: AtomProps<"document_link">) {
  const raw = props as Rec;
  const href = safeUrl(props.document_url ?? raw.url ?? raw.href);
  const label = text(props.label ?? raw.title ?? raw.name);
  const iconType = text(props.icon_type);

  if (!label && !href) return <EmptyNote>No document link provided.</EmptyNote>;

  const extMatch = href ? FILE_EXT.exec(href) : null;
  const badge = extMatch ? extMatch[1].toUpperCase() : "";
  const displayLabel = label || href || "Document";

  const content = (
    <>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-accent)]">
        {iconType ? <AtomIcon name={iconType} size={15} /> : <FileText className="size-4" />}
      </span>
      <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[var(--aurora-text)]">
        {displayLabel}
      </span>
      {badge ? <Pill tone="neutral">{badge}</Pill> : null}
      <ExternalLink className="size-3.5 shrink-0 text-[var(--aurora-text3)]" />
    </>
  );

  const classes =
    "aurora-g inline-flex w-full max-w-[28rem] min-w-0 items-center gap-2.5 !rounded-xl px-3.5 py-2.5 text-left transition-colors hover:border-[var(--aurora-line2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]";

  if (href && href !== "#") {
    const external = /^https:/i.test(href);
    return (
      <a
        href={href}
        onClick={() => emit("press")}
        className={classes}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={() => emit("press")} className={`${classes} cursor-pointer`}>
      {content}
    </button>
  );
}
