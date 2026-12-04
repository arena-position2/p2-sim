"use client";

import { AtomCard, itemsOf, pick, rec, Rich, type AtomProps } from "../shared";

export default function Steps({ props }: AtomProps<"steps">) {
  const raw = rec(props);
  const items = itemsOf(raw, "items", "steps");
  if (!items.length) return null;

  return (
    <AtomCard>
      <ol className="flex flex-col gap-4">
        {items.map((item, index) => {
          const label = pick(item, "label", "title", "name");
          const body = pick(item, "text", "body", "content");
          const detail = pick(item, "detail", "description");
          const primaryText = label && body ? body : !label ? body : "";

          return (
            <li key={index} className="flex items-start gap-3.5">
              <span
                aria-hidden
                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[image:var(--aurora-grad-primary)] text-[12px] font-bold text-white"
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                {label ? (
                  <div className="text-[14px] font-semibold text-[var(--aurora-text)]">{label}</div>
                ) : null}
                {primaryText ? (
                  <Rich
                    value={primaryText}
                    className={label ? "mt-0.5 text-[13px] text-[var(--aurora-text2)]" : "text-[14px] text-[var(--aurora-text)]"}
                  />
                ) : null}
                {detail ? (
                  <Rich value={detail} className="mt-1 text-[12px] text-[var(--aurora-text3)]" />
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </AtomCard>
  );
}
