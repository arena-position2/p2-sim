"use client";

import { length, safeMediaUrl, text, type AtomProps } from "../shared";

export default function ImageAtom({ props }: AtomProps<"image">) {
  const src = safeMediaUrl(props.url ?? props.src);
  if (!src) return null;

  const alt = text(props.alt);
  const caption = text(props.caption);
  const width = length(props.width, "100%");

  return (
    <figure className="flex min-w-0 flex-col items-center">
      <div
        className="max-w-full overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]"
        style={{ width }}
      >
        <img src={src} alt={alt} loading="lazy" className="block h-auto w-full object-cover" />
      </div>
      {caption ? (
        <figcaption className="mt-2 max-w-full text-center text-[12px] leading-relaxed text-[var(--aurora-text3)]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
