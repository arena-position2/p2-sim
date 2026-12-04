"use client";

import { ArrowRight } from "lucide-react";
import { AtomCard, color, EmptyNote, itemsOf, pick, safeUrl, text, type AtomProps } from "../shared";

export default function NextStepStrip({ props, emit }: AtomProps<"next_step_strip">) {
  const steps = itemsOf(props, "steps");
  const accent = color(props.accent);

  if (!steps.length) {
    return (
      <AtomCard>
        <EmptyNote>No next steps provided</EmptyNote>
      </AtomCard>
    );
  }

  return (
    <AtomCard className="overflow-hidden !p-0">
      <ol className="grid grid-cols-1 divide-y divide-[var(--aurora-line)] sm:grid-cols-2 sm:divide-y-0 lg:flex lg:divide-x lg:divide-y-0">
        {steps.slice(0, 12).map((step, index) => {
          const number = text(step.number) || String(index + 1);
          const label = pick(step, "label", "title", "name");
          const detail = pick(step, "detail", "action", "description", "body");
          const href = safeUrl(step.url ?? step.href);

          return (
            <li
              key={index}
              className="flex min-w-0 flex-1 flex-col justify-between gap-2 p-4 sm:border-b sm:border-r sm:border-[var(--aurora-line)] lg:border-0"
            >
              <div>
                <div
                  className="mb-1.5 font-mono text-[20px] font-black leading-none tracking-tight"
                  style={{ color: accent }}
                >
                  {number}
                </div>
                {label ? (
                  <div className="text-[14px] font-semibold text-[var(--aurora-text)]">
                    {label}
                  </div>
                ) : null}
                {detail ? (
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--aurora-text2)]">
                    {detail}
                  </p>
                ) : null}
              </div>

              {href && href !== "#" ? (
                <a
                  href={href}
                  {...(/^https:/i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  onClick={() => emit("press")}
                  className="mt-1 inline-flex w-fit items-center gap-1 text-[12px] font-semibold transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
                  style={{ color: accent }}
                >
                  <span>Open</span>
                  <ArrowRight aria-hidden className="size-3.5" />
                </a>
              ) : null}
            </li>
          );
        })}
      </ol>
    </AtomCard>
  );
}
