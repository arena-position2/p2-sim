"use client";

import { ExternalLink } from "lucide-react";
import { ActionLink, AtomCard, clamp, num, pick, safeUrl, type AtomProps } from "../shared";
import { SafeIframe } from "../shared/embed";

function toFigmaEmbedUrl(raw: string): string {
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return "";
    if (parsed.hostname === "embed.figma.com") return parsed.toString();
    if (parsed.hostname === "www.figma.com") {
      if (parsed.pathname.startsWith("/embed")) return parsed.toString();
      return `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(parsed.toString())}`;
    }
    return parsed.toString();
  } catch {
    return "";
  }
}

export default function FigmaEmbed({ props }: AtomProps<"figma_embed">) {
  const rawUrl = pick(props, "embed_url", "url", "src");
  const title = pick(props, "title", "label", "name") || "Figma Design Preview";
  const height = clamp(Math.round(num(props.height, 460)), 240, 900);
  const openUrl = safeUrl(props.url ?? props.embed_url);
  const embedSrc = toFigmaEmbedUrl(rawUrl);

  return (
    <AtomCard
      title={title}
      actions={
        openUrl && openUrl !== "#" ? (
          <ActionLink
            label={
              <span className="inline-flex items-center gap-1">
                Open
                <ExternalLink className="size-3" />
              </span>
            }
            href={openUrl}
            variant="tertiary"
          />
        ) : undefined
      }
    >
      <SafeIframe src={embedSrc} title={title} height={height} fallbackLabel="Open in Figma" />
    </AtomCard>
  );
}
