"use client";

import { AtomCard, bool, clamp, num, text, type AtomProps } from "../shared";
import { BrickStage, ROCKET_BRICKS } from "./_ab3-bricks";

const RATIOS: Record<string, string> = {
  "16:9": "16 / 9",
  "4:3": "4 / 3",
  "1:1": "1 / 1",
  "3:4": "3 / 4",
  "9:16": "9 / 16",
};

export default function BlockRocket({ props, emit }: AtomProps<"block_rocket">) {
  const angle = clamp(num(props.angle, 24), -360, 360);
  const elevation = clamp(num(props.elevation, 26), 7, 75);
  const look = text(props.look, "studio") === "instructions" ? "instructions" : "studio";
  const baseRaw = text(props.base).trim();
  const base = baseRaw === "none" ? "none" : /^#[0-9a-f]{6}$/i.test(baseRaw) ? baseRaw : "#257a3e";
  const ratio = RATIOS[text(props.ratio, "16:9")] ?? "16 / 9";
  const fill = bool(props.fill, false);
  const label = text(props.label, "Brick rocket").slice(0, 80);

  return (
    <AtomCard title={label} className={fill ? "h-full" : undefined}>
      <BrickStage
        bricks={ROCKET_BRICKS}
        label={label}
        angle={angle}
        elevation={elevation}
        look={look}
        base={base}
        aspectRatio={ratio}
        height={fill ? 320 : undefined}
        showScrubber
        onInteract={() => emit("press")}
      />
    </AtomCard>
  );
}
