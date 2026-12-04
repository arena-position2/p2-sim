"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import { bool, clamp, EmptyNote, itemsOf, num, pick, safeMediaUrl, text, type AtomProps } from "../shared";

const COLS_CLASS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
};

export default function PhotoGrid({ props, emit }: AtomProps<"photo_grid">) {
  const images = itemsOf(props, "images", "rows");
  const cols = clamp(Math.round(num(props.cols, 3)), 1, 4);

  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  if (!images.length) {
    return <EmptyNote>No photos to display.</EmptyNote>;
  }

  return (
    <div className={`grid gap-3 ${COLS_CLASS[cols] ?? COLS_CLASS[3]}`}>
      {images.map((item, idx) => {
        const key = text(item.id, String(idx));
        const url = safeMediaUrl(item.url ?? item.src ?? item.image);
        const caption = pick(item, "caption", "name", "title", "label");
        const alt = text(item.alt, caption || `Photo ${idx + 1}`);
        const badge = text(item.badge).trim();
        const isActive = Object.hasOwn(toggled, key) ? toggled[key] : bool(item.active, false);

        return (
          <button
            key={key}
            type="button"
            aria-pressed={isActive}
            onClick={() => {
              setToggled((prev) => ({ ...prev, [key]: !isActive }));
              emit("select");
            }}
            className={`group relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-xl border bg-[var(--aurora-inset)] text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
              isActive
                ? "border-[var(--aurora-accent)] ring-2 ring-[var(--aurora-accent)]/40"
                : "border-[var(--aurora-line)] hover:border-[var(--aurora-line2)]"
            }`}
          >
            {url ? (
              <img
                src={url}
                alt={alt}
                loading="lazy"
                className="block size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-1.5 text-[var(--aurora-text3)]">
                <ImageOff className="size-5" aria-hidden />
                <span className="text-[11px]">No image</span>
              </div>
            )}

            {badge ? (
              <span
                className={`absolute top-2 right-2 rounded-full px-2 py-0.5 text-[11px] font-bold shadow-sm ${
                  isActive
                    ? "bg-[var(--aurora-accent)] text-white"
                    : "bg-black/65 text-white backdrop-blur-sm"
                }`}
              >
                {badge}
              </span>
            ) : null}

            {caption ? (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3 pt-6 pb-2.5">
                <div className="truncate text-[12px] font-semibold text-white">{caption}</div>
              </div>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
