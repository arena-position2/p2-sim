"use client";

import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { list, rec, safeUrl, text, type AtomProps } from "../shared";

type PlatformSpec = {
  label: string;
  bg: string;
  buildHref: (encodedUrl: string, encodedTitle: string) => string;
};

const PLATFORMS: Record<string, PlatformSpec> = {
  twitter: {
    label: "X / Twitter",
    bg: "#0f172a",
    buildHref: (u, t) =>
      `https://twitter.com/intent/tweet?url=${u}${t ? `&text=${t}` : ""}`,
  },
  x: {
    label: "X / Twitter",
    bg: "#0f172a",
    buildHref: (u, t) =>
      `https://twitter.com/intent/tweet?url=${u}${t ? `&text=${t}` : ""}`,
  },
  linkedin: {
    label: "LinkedIn",
    bg: "#0a66c2",
    buildHref: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
  },
  facebook: {
    label: "Facebook",
    bg: "#1877f2",
    buildHref: (u) => `https://www.facebook.com/sharer/sharer.php?u=${u}`,
  },
  reddit: {
    label: "Reddit",
    bg: "#ff4500",
    buildHref: (u, t) =>
      `https://reddit.com/submit?url=${u}${t ? `&title=${t}` : ""}`,
  },
};

export default function SocialShareBar({ props, emit }: AtomProps<"social_share_bar">) {
  const raw = rec(props);
  const requested = list(props.platforms)
    .map((p) => text(p).trim().toLowerCase())
    .filter((p) => p in PLATFORMS);
  const platforms = requested.length ? requested : ["twitter", "linkedin"];

  const propUrl = safeUrl(props.url);
  const shareUrl = propUrl && propUrl !== "#" ? propUrl : "";
  const shareTitle = text(raw.title ?? raw.text);
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(shareTitle);

  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const target =
      shareUrl ||
      (typeof window !== "undefined" && /^https:/i.test(window.location.href)
        ? window.location.href
        : "");
    if (!target) return;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(target);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Clipboard unavailable
    }
    emit("press");
  };

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Share">
      {platforms.map((key) => {
        const spec = PLATFORMS[key];
        const href = safeUrl(spec.buildHref(encodedUrl, encodedTitle));
        if (!href) return null;
        return (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => emit("press")}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2"
            style={{ background: spec.bg }}
          >
            <Share2 aria-hidden className="size-3.5" />
            {spec.label}
          </a>
        );
      })}

      {shareUrl ? (
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-2 text-[13px] font-semibold text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
        >
          {copied ? (
            <Check aria-hidden className="size-3.5 text-[var(--aurora-done)]" />
          ) : (
            <Link2 aria-hidden className="size-3.5" />
          )}
          {copied ? "Copied" : "Copy link"}
        </button>
      ) : null}
    </div>
  );
}
