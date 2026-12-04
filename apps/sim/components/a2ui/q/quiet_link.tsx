"use client";

import { pick, safeUrl, type AtomProps } from "../shared";

export default function QuietLink({ props, emit }: AtomProps<"quiet_link">) {
  const label = pick(props, "text", "label", "title");
  if (!label) return null;

  const href = safeUrl(props.url ?? props.href);
  const classes =
    "inline-flex cursor-pointer items-center justify-center rounded px-1.5 py-1 text-[13px] text-[var(--aurora-text3)] underline underline-offset-2 transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]";

  return (
    <div className="flex justify-center text-center">
      {href && href !== "#" ? (
        <a
          href={href}
          {...(/^https:/i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          onClick={() => emit("press")}
          className={classes}
        >
          {label}
        </a>
      ) : (
        <button type="button" onClick={() => emit("press")} className={classes}>
          {label}
        </button>
      )}
    </div>
  );
}
