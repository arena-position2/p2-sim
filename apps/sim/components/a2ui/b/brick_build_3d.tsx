"use client";

import { useMemo, useState } from "react";
import { AtomCard, bool, clamp, isRec, list, num, text, type AtomProps } from "../shared";
import {
  BrickStage,
  BUILTIN_SHAPES,
  buildShape,
  parseBricks,
  parsePalette,
  parsePartsModel,
  type Brick,
  type BuiltinShape,
} from "./_ab3-bricks";

function isBuiltinShape(value: string): value is BuiltinShape {
  return (BUILTIN_SHAPES as string[]).includes(value);
}

export default function BrickBuild3d({ props, emit }: AtomProps<"brick_build_3d">) {
  const palette = useMemo(() => parsePalette(props.palette), [props.palette]);
  const explicitParts = useMemo(() => parsePartsModel(props.partsModel), [props.partsModel]);
  const explicitBricks = useMemo(() => parseBricks(props.bricks, palette), [props.bricks, palette]);

  const customModels = useMemo(() => {
    const rawModels = list(props.models).slice(0, 8);
    const out: Array<{ name: string; bricks: Brick[] }> = [];
    rawModels.forEach((entry, idx) => {
      if (!isRec(entry)) return;
      const modelPalette = parsePalette(entry.palette);
      const parsed = parseBricks(entry.bricks, modelPalette.length ? modelPalette : palette);
      if (!parsed.length) return;
      out.push({ name: text(entry.name, `Model ${idx + 1}`), bricks: parsed });
    });
    return out;
  }, [props.models, palette]);

  const shapeRaw = text(props.shape, "heart").toLowerCase();
  const initialShape: BuiltinShape = isBuiltinShape(shapeRaw) ? shapeRaw : "heart";
  const initialModelName = text(props.model);
  const initialSelection =
    !explicitParts.length && !explicitBricks.length && initialModelName && customModels.some((m) => m.name === initialModelName)
      ? `custom:${initialModelName}`
      : `shape:${initialShape}`;

  const [selected, setSelected] = useState(initialSelection);

  const bricks = useMemo(() => {
    if (explicitParts.length) return explicitParts;
    if (explicitBricks.length) return explicitBricks;
    if (selected.startsWith("custom:")) {
      const target = selected.slice("custom:".length);
      const match = customModels.find((m) => m.name === target);
      if (match) return match.bricks;
    }
    const shapeKey = selected.startsWith("shape:") ? selected.slice("shape:".length) : initialShape;
    return buildShape(isBuiltinShape(shapeKey) ? shapeKey : "heart");
  }, [explicitParts, explicitBricks, selected, customModels, initialShape]);

  const mode = text(props.mode, "animate") === "steps" ? "steps" : "animate";
  const step = Math.max(1, Math.round(num(props.step, 1)));
  const speed = clamp(num(props.speed, 1), 0.1, 4);
  const orbit = bool(props.orbit, true);
  const height = clamp(Math.round(num(props.height, 360)), 160, 900);
  const bgRaw = text(props.bg).trim();
  const bg = /^#[0-9a-f]{6}$/i.test(bgRaw) ? bgRaw : null;
  const scrubber = bool(props.scrubber, true);
  const checks = bool(props.checks, true);
  const parts = bool(props.parts, false);
  const look = text(props.look, "instructions") === "studio" ? "studio" : "instructions";
  const baseRaw = text(props.base).trim();
  const base = baseRaw === "none" ? "none" : /^#[0-9a-f]{6}$/i.test(baseRaw) ? baseRaw : "#257a3e";
  const showPicker =
    !explicitParts.length &&
    !explicitBricks.length &&
    (props.picker !== undefined ? bool(props.picker) : customModels.length > 0);

  return (
    <AtomCard
      title="3D Brick Builder"
      actions={
        showPicker ? (
          <select
            aria-label="Select brick model"
            value={selected}
            onChange={(e) => {
              setSelected(e.target.value);
              emit("change");
            }}
            className="cursor-pointer rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 text-[12px] font-medium text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
          >
            {BUILTIN_SHAPES.map((s) => (
              <option key={s} value={`shape:${s}`}>
                {s[0].toUpperCase() + s.slice(1)}
              </option>
            ))}
            {customModels.map((m) => (
              <option key={m.name} value={`custom:${m.name}`}>
                {m.name}
              </option>
            ))}
          </select>
        ) : undefined
      }
    >
      <BrickStage
        bricks={bricks}
        label="Interactive 3D brick model"
        height={height}
        bg={bg}
        look={look}
        base={base}
        initialMode={mode}
        initialStep={step}
        speed={speed}
        autoOrbit={orbit}
        showScrubber={scrubber}
        showChecks={checks}
        showParts={parts}
        onInteract={() => emit("press")}
      />
    </AtomCard>
  );
}
