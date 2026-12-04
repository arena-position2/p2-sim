"use client";

import { ArrowUpRight } from "lucide-react";
import { bool, pick, safeUrl, type AtomProps } from "../shared";

export default function LinkButton({ props, emit }: AtomProps<"link_button">) {
  const label = pick(props, "label", "text", "title") || "Open link";
  const href = safeUrl(props.url ?? props.href);
  const sameTab = bool(props.same_tab, false);
  const external = Boolean(href && /^https:/i.test(href) && !sameTab);

  const classes =
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[image:var(--aurora-grad-primary)] px-5 py-2.5 text-[14px] font-semibold text-white shadow-[0_4px_16px_rgba(var(--aurora-glow),0.28)] transition-all hover:opacity-95 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2";

  const content = (
    <>
      <span>{label}</span>
      {external ? <ArrowUpRight aria-hidden className="size-4 shrink-0" /> : null}
    </>
  );

  if (href && href !== "#") {
    return (
      <div className="flex flex-wrap">
        <a
          href={href}
          {...(sameTab ? {} : { target: "_blank", rel: "noopener noreferrer" })}
          onClick={() => emit("press")}
          className={classes}
        >
          {content}
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap">
      <button type="button" onClick={() => emit("press")} className={classes}>
        {content}
      </button>
    </div>
  );
}
