"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { text, type AtomProps } from "../shared";

export default function ScrollToTop({ props, emit }: AtomProps<"scroll_to_top">) {
  const behavior = text(props.behavior, "smooth").toLowerCase() === "auto" ? "auto" : "smooth";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onScroll = () => {
      setScrolled(window.scrollY > 300);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleClick = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior });
    }
    emit("press");
  };

  return (
    <div className="flex items-center justify-end py-1">
      <button
        type="button"
        onClick={handleClick}
        aria-label="Scroll to top"
        className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--aurora-line2)] bg-[var(--aurora-panel)] px-3.5 py-2 text-[12px] font-semibold text-[var(--aurora-text)] shadow-sm transition-all hover:border-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
          scrolled ? "ring-1 ring-[var(--aurora-accent)]/40" : ""
        }`}
      >
        <ArrowUp className="size-3.5 text-[var(--aurora-accent)]" aria-hidden />
        <span>Back to top</span>
      </button>
    </div>
  );
}
