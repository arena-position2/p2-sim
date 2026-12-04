"use client";

import { Play } from "lucide-react";
import { SafeIframe, youtubeId } from "../shared/embed";
import { AtomCard, clamp, EmptyNote, num, Pill, text, type AtomProps } from "../shared";

function resolveMediaEmbed(rawUrl: string): { src: string; platform: string } {
  const url = rawUrl.trim();
  const yt = youtubeId(url);
  if (yt) {
    return { src: `https://www.youtube-nocookie.com/embed/${yt}?rel=0`, platform: "YouTube" };
  }
  const loom = url.match(/loom\.com\/(?:share|embed)\/([a-zA-Z0-9]+)/i);
  if (loom?.[1]) {
    return { src: `https://www.loom.com/embed/${loom[1]}`, platform: "Loom" };
  }
  const slides = url.match(/docs\.google\.com\/presentation\/d\/([^/?#]+)/i);
  if (slides?.[1]) {
    return { src: `https://docs.google.com/presentation/d/${slides[1]}/embed?start=false&loop=false`, platform: "Google Slides" };
  }
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeo?.[1]) {
    return { src: `https://player.vimeo.com/video/${vimeo[1]}`, platform: "Vimeo" };
  }
  return { src: url, platform: "Media" };
}

export default function MediaStreamCard({ props }: AtomProps<"media_stream_card">) {
  const rawUrl = text(props.url).trim();
  const title = text(props.title).trim();
  const height = clamp(num(props.height, 360), 180, 900);

  if (!rawUrl) {
    return <EmptyNote>No media URL provided.</EmptyNote>;
  }

  const { src, platform } = resolveMediaEmbed(rawUrl);
  const heading = title || platform;

  return (
    <AtomCard
      title={
        <span className="inline-flex items-center gap-2">
          <Play aria-hidden className="size-3.5 text-[var(--aurora-accent)]" />
          <span>{heading}</span>
        </span>
      }
      actions={<Pill tone="accent">{platform}</Pill>}
    >
      <SafeIframe src={src} title={heading} height={height} fallbackLabel={`Open on ${platform}`} />
    </AtomCard>
  );
}
