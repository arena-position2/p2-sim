"use client";

import { AtomIcon } from "../shared/icon";
import {
  AtomCard,
  bool,
  clamp,
  num,
  Pill,
  text,
  type AtomProps,
} from "../shared";

const TIME_STYLES: Record<string, { bg: string; fg: string; accent: string }> = {
  dawn: {
    bg: "linear-gradient(135deg, rgba(251,146,60,0.18), rgba(167,139,250,0.18))",
    fg: "var(--aurora-text)",
    accent: "#fb923c",
  },
  day: {
    bg: "linear-gradient(135deg, rgba(56,189,248,0.14), rgba(99,102,241,0.12))",
    fg: "var(--aurora-text)",
    accent: "var(--aurora-accent)",
  },
  dusk: {
    bg: "linear-gradient(135deg, rgba(139,92,246,0.22), rgba(244,114,182,0.18))",
    fg: "var(--aurora-text)",
    accent: "#f472b6",
  },
  night: {
    bg: "linear-gradient(135deg, rgba(15,23,42,0.88), rgba(30,41,59,0.92))",
    fg: "#f8fafc",
    accent: "#93c5fd",
  },
};

const ASSET_ICON_MAP: Array<[RegExp, string]> = [
  [/person|human|doctor|worker|chef|nurse|student|avatar/i, "user"],
  [/tree|forest|plant|leaf/i, "trees"],
  [/car|truck|bus|van|vehicle/i, "car"],
  [/plane|jet|flight|aircraft/i, "plane"],
  [/ship|boat|yacht/i, "ship"],
  [/house|home|cabin/i, "house"],
  [/building|office|tower|city|hospital/i, "building-2"],
  [/rocket|space|launch/i, "rocket"],
  [/sun|solar/i, "sun"],
  [/moon|night/i, "moon"],
  [/cloud|weather/i, "cloud"],
  [/laptop|computer|desk|monitor/i, "laptop"],
  [/phone|mobile/i, "smartphone"],
  [/book|library|notebook/i, "book-open"],
  [/coffee|cup|mug/i, "coffee"],
  [/dog|cat|pet|paw/i, "paw-print"],
  [/star|sparkle/i, "sparkles"],
  [/chart|graph|data/i, "chart-column"],
  [/globe|earth|world/i, "globe"],
  [/clock|watch|time/i, "clock"],
  [/heart|love/i, "heart"],
  [/shield|security|lock/i, "shield"],
];

function iconForAsset(asset: string): string {
  for (const [pattern, icon] of ASSET_ICON_MAP) {
    if (pattern.test(asset)) return icon;
  }
  return asset || "sparkles";
}

function prettyName(asset: string): string {
  return asset.replace(/[-_]+/g, " ").trim();
}

export default function Clipart({ props }: AtomProps<"clipart">) {
  const asset = text(props.asset);
  const variant = text(props.variant);
  const scale = clamp(num(props.scale, 1), 0.2, 5);
  const flip = bool(props.flip, false);
  const timeKey = text(props.time, "day").toLowerCase();
  const palette = TIME_STYLES[timeKey] ?? TIME_STYLES.day;
  const label = text(props.label);
  const alt = text(props.alt) || label || prettyName(asset) || "Clipart illustration";

  const visualScale = clamp(scale, 0.5, 2);
  const iconName = iconForAsset(variant ? `${asset} ${variant}` : asset);

  return (
    <AtomCard as="figure" className="inline-flex flex-col items-center text-center" bodyClassName="flex flex-col items-center gap-2.5">
      <div
        role="img"
        aria-label={alt}
        className="flex min-h-[112px] min-w-[140px] flex-col items-center justify-center rounded-xl border border-[var(--aurora-line)] px-6 py-5"
        style={{ background: palette.bg, color: palette.fg }}
      >
        <div
          style={{
            transform: `scale(${visualScale})${flip ? " scaleX(-1)" : ""}`,
            color: palette.accent,
          }}
        >
          <AtomIcon name={iconName} size={40} />
        </div>
        {asset ? (
          <span className="mt-2.5 text-[11px] font-medium capitalize opacity-80">
            {prettyName(asset)}
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {variant ? <Pill tone="accent">{prettyName(variant)}</Pill> : null}
        {timeKey !== "day" && TIME_STYLES[timeKey] ? <Pill tone="neutral">{timeKey}</Pill> : null}
      </div>

      {label ? (
        <figcaption className="text-[12.5px] text-[var(--aurora-text2)]">{label}</figcaption>
      ) : null}
    </AtomCard>
  );
}
