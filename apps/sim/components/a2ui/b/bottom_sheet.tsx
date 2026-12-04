"use client";

import { cn } from "@sim/emcn";
import { num, text, useAtomValue, type AtomProps } from "../shared";

export default function BottomSheet({ props, emit, bindings, children }: AtomProps<"bottom_sheet">) {
  const title = text(props.title);
  const subtitle = text(props.subtitle);
  const peek = Math.max(96, Math.round(num(props.peek, 180)));
  const [expanded, setExpanded] = useAtomValue<boolean>(props.expanded ?? undefined, bindings?.expanded, false);

  return (
    <section
      className="aurora-g flex min-w-0 flex-col overflow-hidden !p-0 transition-[max-height] duration-300 ease-out"
      style={{ maxHeight: expanded ? "85vh" : `${peek}px` }}
    >
      <button
        type="button"
        aria-expanded={expanded}
        aria-label={expanded ? "Collapse sheet" : "Expand sheet"}
        onClick={() => {
          setExpanded(!expanded);
          emit("change");
        }}
        className="flex w-full shrink-0 cursor-pointer justify-center pt-2.5 pb-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--aurora-accent)]"
      >
        <span aria-hidden className="h-1 w-10 rounded-full bg-[var(--aurora-line2)]" />
      </button>
      {title || subtitle ? (
        <header className="shrink-0 px-4 pb-2">
          {title ? <div className="text-[15px] font-semibold text-[var(--aurora-text)]">{title}</div> : null}
          {subtitle ? <div className={cn("text-[12px] text-[var(--aurora-text3)]", title && "mt-0.5")}>{subtitle}</div> : null}
        </header>
      ) : null}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">{children}</div>
    </section>
  );
}
