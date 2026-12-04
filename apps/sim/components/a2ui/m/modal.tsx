"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { AURORA_UI } from "@/app/app-builder/aurora-ui";
import { AtomBlocks, hasBlocks } from "../shared/blocks";
import { AtomIcon } from "../shared/icon";
import { Muted, rec, Rich, text, useAtomValue, type AtomProps } from "../shared";

const SIZE_CLASS: Record<string, string> = {
  sm: "max-w-[24rem]",
  md: "max-w-[32rem]",
  lg: "max-w-2xl",
};

const DRAWER_SIZE: Record<string, string> = {
  sm: "max-w-[24rem]",
  md: "max-w-[28rem]",
  lg: "max-w-[36rem]",
};

const POPOVER_SIZE: Record<string, string> = {
  sm: "w-72",
  md: "w-80 sm:w-96",
  lg: "w-96 sm:w-[28rem]",
};

export default function Modal({ props, bindings, emit, children }: AtomProps<"modal">) {
  const raw = rec(props);
  const title = text(props.title);
  const description = text(raw.description);
  const sizeKey = text(props.size, "md").toLowerCase();
  const presentation = text(raw.presentation ?? raw.variant, "modal").toLowerCase();
  const isDrawer = presentation === "drawer" || presentation === "sheet";
  const isPopover = presentation === "popover" || presentation === "popup";

  const triggerIcon = text(raw.trigger_icon ?? raw.icon);
  const triggerVariant = text(raw.trigger_variant, isPopover ? "secondary" : "primary").toLowerCase();
  const isIconOnly = triggerVariant === "icon";
  const triggerLabel = text(props.trigger_label) || (title ? title : "Open");
  const explicitClose = text(raw.close_label ?? raw.cancel_label);
  const closeLabel = explicitClose || "Close";
  const confirmLabel = text(raw.confirm_label);
  const nestedBlocks = props.children ?? raw.blocks;
  const hasNested = hasBlocks(nestedBlocks);
  const showFooter = Boolean(confirmLabel || explicitClose || !children);

  const [open, setOpen] = useAtomValue<boolean>(
    typeof raw.open === "boolean" ? raw.open : undefined,
    bindings?.open,
    false,
  );
  const headingId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        emit("close");
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (isPopover && containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        emit("close");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    if (isPopover) window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (isPopover) window.removeEventListener("mousedown", onPointerDown);
    };
  }, [open, isPopover, emit, setOpen]);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    emit(next ? "press" : "close");
  };

  const handleClose = () => {
    setOpen(false);
    emit("close");
  };

  const handleConfirm = () => {
    setOpen(false);
    emit("press");
    emit("close");
  };

  const triggerClass = isIconOnly
    ? "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] transition-colors hover:border-[var(--aurora-line2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
    : triggerVariant === "secondary" || triggerVariant === "ghost"
      ? `${AURORA_UI.buttonSecondary} inline-flex cursor-pointer items-center gap-2`
      : `${AURORA_UI.buttonPrimary} inline-flex cursor-pointer items-center gap-2`;

  const header = (
    <div className="flex items-start justify-between gap-3 border-b border-[var(--aurora-line)] px-5 py-3.5">
      <div className="min-w-0">
        {title ? (
          <h2 id={headingId} className="text-[15px] font-semibold leading-snug text-[var(--aurora-text)]">
            {title}
          </h2>
        ) : null}
        {description ? <Muted className="mt-1">{description}</Muted> : null}
      </div>
      <button
        type="button"
        onClick={handleClose}
        aria-label="Close"
        className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--aurora-text3)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
      >
        <X className="size-4" />
      </button>
    </div>
  );

  const body = (
    <div className="flex min-w-0 flex-1 flex-col gap-3.5 overflow-y-auto px-5 py-4">
      {hasNested ? <AtomBlocks blocks={nestedBlocks} /> : null}
      {!hasNested && typeof nestedBlocks === "string" ? <Rich value={nestedBlocks} /> : null}
      {children}
    </div>
  );

  const footer = showFooter ? (
    <div className="flex items-center justify-end gap-2 border-t border-[var(--aurora-line)] px-5 py-3">
      <button type="button" onClick={handleClose} className={`${AURORA_UI.buttonSecondary} cursor-pointer`}>
        {closeLabel}
      </button>
      {confirmLabel ? (
        <button type="button" onClick={handleConfirm} className={`${AURORA_UI.buttonPrimary} cursor-pointer`}>
          {confirmLabel}
        </button>
      ) : null}
    </div>
  ) : null;

  return (
    <div ref={containerRef} className="relative inline-flex min-w-0">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-label={isIconOnly ? triggerLabel : undefined}
        title={isIconOnly ? triggerLabel : undefined}
        className={triggerClass}
      >
        {triggerIcon ? <AtomIcon name={triggerIcon} size={15} /> : null}
        {!isIconOnly ? <span>{triggerLabel}</span> : null}
      </button>

      {open && isPopover ? (
        <div
          role="dialog"
          aria-labelledby={title ? headingId : undefined}
          aria-label={title ? undefined : triggerLabel}
          className={`aurora-g absolute right-0 top-full z-50 mt-2 flex max-h-[75vh] ${POPOVER_SIZE[sizeKey] ?? POPOVER_SIZE.md} max-w-[calc(100vw-2rem)] flex-col overflow-hidden !rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-panel)] shadow-2xl`}
        >
          {header}
          {body}
          {footer}
        </div>
      ) : null}

      {open && isDrawer ? (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? headingId : undefined}
            aria-label={title ? undefined : triggerLabel}
            className={`aurora-g relative flex h-full w-full ${DRAWER_SIZE[sizeKey] ?? DRAWER_SIZE.md} flex-col overflow-hidden border-l border-[var(--aurora-line)] bg-[var(--aurora-panel)] shadow-2xl`}
          >
            {header}
            {body}
            {footer}
          </div>
        </div>
      ) : null}

      {open && !isPopover && !isDrawer ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? headingId : undefined}
            aria-label={title ? undefined : triggerLabel}
            className={`aurora-g relative flex max-h-[85vh] w-full ${SIZE_CLASS[sizeKey] ?? SIZE_CLASS.md} flex-col overflow-hidden !rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-panel)] shadow-2xl`}
          >
            {header}
            {body}
            {footer}
          </div>
        </div>
      ) : null}
    </div>
  );
}
