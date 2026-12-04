"use client";

import { Pill, text, toneOf, type AtomProps, type Tone } from "../shared";

const STATUS_TONE: Record<string, Tone> = {
  stable: "success",
  beta: "info",
  alpha: "warning",
  rc: "accent",
};

export default function VersionBadge({ props }: AtomProps<"version_badge">) {
  const rawVersion = text(props.version).trim();
  const status = text(props.status, "stable").trim();
  const statusKey = status.toLowerCase();

  if (!rawVersion && !status) return null;

  const formattedVersion = rawVersion ? (/^v/i.test(rawVersion) ? rawVersion : `v${rawVersion}`) : "";
  const tone: Tone = STATUS_TONE[statusKey] ?? toneOf(statusKey, "neutral");

  return (
    <Pill tone={tone} dot className="font-mono text-[12px] px-2.5 py-1">
      {formattedVersion ? <span>{formattedVersion}</span> : null}
      {status && statusKey !== "stable" ? (
        <span className="font-normal opacity-80">{formattedVersion ? `· ${status}` : status}</span>
      ) : null}
    </Pill>
  );
}
