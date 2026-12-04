"use client";

import { MapPin } from "lucide-react";
import { SafeIframe } from "../shared/embed";
import { clamp, EmptyNote, num, pick, text, type AtomProps } from "../shared";

export default function MapsEmbed({ props }: AtomProps<"maps_embed">) {
  const query = pick(props, "q", "query", "location").trim();
  const height = clamp(num(props.height, 360), 160, 900);
  const zoom = clamp(Math.round(num(props.zoom, 14)), 1, 20);
  const caption = text(props.caption).trim();

  if (!query) {
    return <EmptyNote>No map location provided.</EmptyNote>;
  }

  const src = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&output=embed&z=${zoom}`;

  return (
    <figure className="min-w-0">
      <SafeIframe
        src={src}
        title={query}
        height={height}
        fallbackLabel="Open in Google Maps"
        allow="fullscreen"
      />
      {caption ? (
        <figcaption className="mt-2 flex items-center gap-1.5 text-[12px] text-[var(--aurora-text3)]">
          <MapPin aria-hidden className="size-3.5 shrink-0" />
          <span>{caption}</span>
        </figcaption>
      ) : null}
    </figure>
  );
}
