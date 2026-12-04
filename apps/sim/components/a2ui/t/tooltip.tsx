"use client";

import { Tooltip as UiTooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/app-builder/ui/tooltip";
import { pick, rec, type AtomProps } from "../shared";

export default function Tooltip({ props }: AtomProps<"tooltip">) {
  const raw = rec(props);
  const trigger = pick(raw, "trigger_text", "target", "trigger", "label");
  const content = pick(raw, "tooltip_content", "text", "content", "body");

  if (!trigger && !content) return null;

  return (
    <TooltipProvider delayDuration={150}>
      <UiTooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className="inline-flex cursor-help items-center border-b border-dashed border-[var(--aurora-accent)] bg-transparent p-0 text-[14px] font-medium text-[var(--aurora-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
          >
            {trigger || "Info"}
          </button>
        </TooltipTrigger>
        {content ? (
          <TooltipContent className="max-w-[20rem] border-[var(--aurora-line)] bg-[var(--aurora-panel)] text-[12px] leading-relaxed text-[var(--aurora-text)] shadow-[var(--aurora-shadow)]">
            {content}
          </TooltipContent>
        ) : null}
      </UiTooltip>
    </TooltipProvider>
  );
}
