"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { itemsOf, pick, safeUrl, type AtomProps } from "../shared";

export default function CssDropdownMenu({ props, emit }: AtomProps<"css_dropdown_menu">) {
  const trigger = pick(props, "trigger_text", "trigger", "label") || "Menu";
  const items = itemsOf(props, "menu_items", "items");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          setOpen((prev) => !prev);
          emit("press");
        }}
        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] px-3.5 py-2 text-[13px] font-medium text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
      >
        <span>{trigger}</span>
        <ChevronDown aria-hidden className={`size-3.5 text-[var(--aurora-text2)] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          className="aurora-g absolute left-0 top-[calc(100%+6px)] z-30 min-w-[180px] overflow-hidden rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-panel)] py-1 shadow-[var(--aurora-shadow)]"
        >
          {items.length ? (
            items.map((item, index) => {
              const label = pick(item, "label", "title", "name") || `Option ${index + 1}`;
              const href = safeUrl(item.url ?? item.href);
              const itemClass =
                "block w-full cursor-pointer whitespace-nowrap px-3.5 py-2 text-left text-[13px] text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:bg-[var(--aurora-selected)] focus-visible:outline-none";

              if (href && href !== "#") {
                const external = /^https:/i.test(href);
                return (
                  <a
                    key={index}
                    role="menuitem"
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    onClick={() => {
                      setOpen(false);
                      emit("press");
                    }}
                    className={itemClass}
                  >
                    {label}
                  </a>
                );
              }
              return (
                <button
                  key={index}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    emit("press");
                  }}
                  className={itemClass}
                >
                  {label}
                </button>
              );
            })
          ) : (
            <div className="px-3.5 py-2 text-[12px] text-[var(--aurora-text3)]">No items</div>
          )}
        </div>
      ) : null}
    </div>
  );
}
