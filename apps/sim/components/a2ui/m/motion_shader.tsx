"use client";

import { useEffect, useRef } from "react";
import { AtomCard, bool, clamp, color, num, text, useInView, type AtomProps } from "../shared";
import { MotionControls, useMotionClock, useMotionProgress } from "./_m2-motion";

const RATIO_MAP: Record<string, string> = {
  "16:9": "16 / 9",
  "4:3": "4 / 3",
  "1:1": "1 / 1",
  "3:4": "3 / 4",
  "9:16": "9 / 16",
};

const KINDS = new Set(["liquid", "aurora", "silk", "dots", "vortex"]);

function parseHexRgb(hex: string, fallback: [number, number, number]): [number, number, number] {
  const m = hex.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return fallback;
  const raw = m[1];
  if (raw.length === 3) {
    return [parseInt(raw[0] + raw[0], 16), parseInt(raw[1] + raw[1], 16), parseInt(raw[2] + raw[2], 16)];
  }
  return [parseInt(raw.slice(0, 2), 16), parseInt(raw.slice(2, 4), 16), parseInt(raw.slice(4, 6), 16)];
}

function mix3(
  c1: [number, number, number],
  c2: [number, number, number],
  c3: [number, number, number],
  t: number,
): [number, number, number] {
  const u = clamp(t, 0, 1);
  if (u < 0.5) {
    const k = u * 2;
    return [c1[0] + (c2[0] - c1[0]) * k, c1[1] + (c2[1] - c1[1]) * k, c1[2] + (c2[2] - c1[2]) * k];
  }
  const k = (u - 0.5) * 2;
  return [c2[0] + (c3[0] - c2[0]) * k, c2[1] + (c3[1] - c2[1]) * k, c2[2] + (c3[2] - c2[2]) * k];
}

function drawShaderFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  kind: string,
  t: number,
  scale: number,
  c1: [number, number, number],
  c2: [number, number, number],
  c3: [number, number, number],
) {
  if (kind === "dots" || kind === "vortex") {
    ctx.fillStyle = `rgb(${c1[0]}, ${c1[1]}, ${c1[2]})`;
    ctx.fillRect(0, 0, width, height);

    if (kind === "dots") {
      const cols = Math.round(clamp(14 * scale, 10, 32));
      const rows = Math.max(6, Math.round((cols * height) / Math.max(1, width)));
      const cellW = width / cols;
      const cellH = height / rows;
      const maxR = Math.min(cellW, cellH) * 0.44;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const nx = (c + 0.5) / cols;
          const ny = (r + 0.5) / rows;
          const wave = 0.5 + 0.5 * Math.sin(nx * 6.5 * scale - t * 1.4 + Math.cos(ny * 5.2 * scale + t * 0.9));
          const rad = maxR * (0.18 + 0.82 * wave);
          const col = mix3(c2, c3, c2, wave);
          ctx.fillStyle = `rgba(${Math.round(col[0])}, ${Math.round(col[1])}, ${Math.round(col[2])}, ${(0.35 + 0.65 * wave).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc((c + 0.5) * cellW, (r + 0.5) * cellH, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return;
    }

    // vortex
    const cx = width / 2;
    const cy = height / 2;
    const maxDist = Math.hypot(cx, cy);
    const rings = 14;
    const spokes = Math.round(clamp(16 * (scale / 2), 10, 28));
    for (let r = 1; r <= rings; r += 1) {
      const depth = ((r / rings + t * 0.18) % 1);
      const rad = depth * depth * maxDist * 1.1;
      const dotR = Math.max(1.2, depth * 5.5);
      const col = mix3(c1, c2, c3, depth);
      ctx.fillStyle = `rgba(${Math.round(col[0])}, ${Math.round(col[1])}, ${Math.round(col[2])}, ${(0.2 + 0.8 * depth).toFixed(2)})`;
      for (let k = 0; k < spokes; k += 1) {
        const ang = (k / spokes) * Math.PI * 2 + depth * 3.6 + t * 0.5;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }

  // Pixel field approximation for liquid / aurora / silk
  const img = ctx.createImageData(width, height);
  const data = img.data;
  for (let y = 0; y < height; y += 1) {
    const ny = y / height;
    for (let x = 0; x < width; x += 1) {
      const nx = x / width;
      let v = 0.5;
      if (kind === "aurora") {
        const band1 = Math.sin(nx * 3.5 * scale + t * 0.5 + Math.sin(ny * 2.4 + t * 0.3));
        const band2 = Math.cos(nx * 2.1 * scale - ny * 4.2 + t * 0.4);
        const curtain = Math.exp(-Math.pow((ny - 0.45 - 0.14 * band1) * 3.2, 2));
        v = clamp(curtain * (0.55 + 0.45 * band2), 0, 1);
      } else if (kind === "silk") {
        const fold = Math.sin((nx * 2.8 + ny * 1.9) * scale + Math.sin(ny * 3.1 * scale - t * 0.7) + t * 0.5);
        const sheen = Math.pow(clamp(0.5 + 0.5 * Math.cos(fold * 2.2 + nx * 1.5 - t * 0.4), 0, 1), 2.4);
        v = clamp(0.25 + 0.45 * (0.5 + 0.5 * fold) + 0.35 * sheen, 0, 1);
      } else {
        // liquid domain warp
        const wx = nx * scale + 0.35 * Math.sin(ny * 3.2 * scale + t * 0.6);
        const wy = ny * scale + 0.35 * Math.cos(nx * 3.0 * scale - t * 0.5);
        const f = Math.sin(wx * 2.4 + Math.cos(wy * 2.7 + t * 0.4)) + 0.5 * Math.cos((wx - wy) * 3.1 - t * 0.35);
        v = clamp(0.5 + 0.35 * f, 0, 1);
      }
      const rgb = mix3(c1, c2, c3, v);
      const idx = (y * width + x) * 4;
      data[idx] = Math.round(rgb[0]);
      data[idx + 1] = Math.round(rgb[1]);
      data[idx + 2] = Math.round(rgb[2]);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

export default function MotionShader({ props }: AtomProps<"motion_shader">) {
  const clock = useMotionClock();
  const still = bool(props.still, false);
  const speed = clamp(num(props.speed, 1), 0, 5);
  const span = clamp(num(props.span, 20), 0, 600);
  const durationMs = speed > 0 ? clamp(Math.round((span / speed) * 1000), 2000, 30000) : 12000;

  const local = useMotionProgress({
    durationMs,
    loop: true,
    autoplay: !still && speed > 0 && !clock?.controlled,
    initialProgress: still ? 0.35 : undefined,
  });

  const p = clamp(clock ? clock.progress : local.progress, 0, 1);
  const s = clamp(clock ? clock.step : local.progress, 0, 1);

  const rawKind = text(props.kind, "liquid").toLowerCase();
  const kind = KINDS.has(rawKind) ? rawKind : "liquid";
  const c1Hex = color(props.color1, "#0b0712");
  const c2Hex = color(props.color2, "#ff3d81");
  const c3Hex = color(props.color3, "#ffb347");
  const scale = clamp(num(props.scale, 2), 0.5, 12);
  const ratio = RATIO_MAP[text(props.ratio, "16:9")] ?? "16 / 9";
  const fill = bool(props.fill, false);
  const radius = clamp(Math.round(num(props.radius, 0)), 0, 60);
  const label = (text(props.label) || "Animated gradient background").slice(0, 60);

  const [viewRef, inView] = useInView<HTMLDivElement>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const shaderTime = (still || local.reducedMotion ? 0.35 : s) * Math.max(1, span);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!inView && !clock?.controlled) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isDotKind = kind === "dots" || kind === "vortex";
    const w = isDotKind ? 320 : 120;
    const h = isDotKind ? 180 : 68;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    const rgb1 = parseHexRgb(c1Hex, [11, 7, 18]);
    const rgb2 = parseHexRgb(c2Hex, [255, 61, 129]);
    const rgb3 = parseHexRgb(c3Hex, [255, 179, 71]);
    drawShaderFrame(ctx, w, h, kind, shaderTime, scale, rgb1, rgb2, rgb3);
  }, [kind, shaderTime, scale, c1Hex, c2Hex, c3Hex, inView, clock?.controlled]);

  const stage = (
    <div
      ref={viewRef}
      data-a2ui-motion
      role="img"
      aria-label={label}
      className="relative w-full overflow-hidden"
      style={{
        height: fill ? "100%" : undefined,
        aspectRatio: fill ? undefined : ratio,
        borderRadius: `${radius}px`,
        background: `linear-gradient(135deg, ${c1Hex}, ${c2Hex} 55%, ${c3Hex})`,
        opacity: clamp(p * 3, 0, 1),
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block size-full object-cover" />
    </div>
  );

  if (clock?.controlled) {
    return stage;
  }

  return (
    <AtomCard bodyClassName="flex flex-col gap-3">
      {stage}
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label={`${label} progress`}
      />
    </AtomCard>
  );
}
