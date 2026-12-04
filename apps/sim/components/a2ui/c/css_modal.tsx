"use client";

import { X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { AtomBlocks, hasBlocks } from "../shared/blocks";
import { ActionLink, AtomTitle, pick, Rich, type AtomProps } from "../shared";

export default function CssModal({ props, emit, children }: AtomProps<"css_modal">) {
  const triggerText = pick(props, "trigger_text", "trigger", "label") || "Open modal";
  const modalTitle = pick(props, "modal_title", "title");
  const modalBody = pick(props, "modal_body", "description", "body", "content");
  const closeLabel = pick(props, "close_button_label", "cancel_label") || "Close";
  const [open, setOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    emit("press");
  };

  return (
    <div className="inline-block">
      <ActionLink
        label={triggerText}
        variant="primary"
        onClick={() => {
          setOpen(true);
          emit("press");
        }}
      />

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={modalTitle ? titleId : undefined}
            className="aurora-g flex max-h-[85vh] w-full max-w-[28rem] flex-col overflow-hidden rounded-2xl border border-[var(--aurora-line2)] bg-[var(--aurora-panel)] p-5 shadow-[var(--aurora-shadow)]"
          >
            <div className="flex items-start justify-between gap-3">
              {modalTitle ? (
                <AtomTitle as="h2" className="text-[16px]">
                  <span id={titleId}>{modalTitle}</span>
                </AtomTitle>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={close}
                aria-label={closeLabel}
                className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
              >
                <X aria-hidden className="size-4" />
              </button>
            </div>

            <div className="mt-3 flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto">
              {modalBody ? <Rich value={modalBody} /> : null}
              {hasBlocks(props.blocks) ? <AtomBlocks blocks={props.blocks} /> : null}
              {children}
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-[var(--aurora-line)] pt-3">
              <ActionLink label={closeLabel} variant="secondary" onClick={close} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
