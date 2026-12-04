"use client";

import type { CSSProperties } from "react";
import { AtomCard, clamp, color, list, num, safeUrl, text, type AtomProps } from "../shared";
import { MotionControls, motionFontFamily, useMotionClock, useMotionProgress } from "./_m2-motion";

interface AccentSegment {
  text: string;
  accent: boolean;
}

function parseAccentRuns(raw: string): AccentSegment[] {
  const segments: AccentSegment[] = [];
  let buf = "";
  let accent = false;
  for (let i = 0; i < raw.length; i += 1) {
    if (raw[i] === "*") {
      if (raw[i + 1] === "*") {
        buf += "*";
        i += 1;
      } else {
        if (buf) segments.push({ text: buf, accent });
        buf = "";
        accent = !accent;
      }
    } else {
      buf += raw[i];
    }
  }
  if (buf) segments.push({ text: buf, accent });
  return segments;
}

const ALIGN_JUSTIFY: Record<string, CSSProperties["justifyContent"]> = {
  start: "flex-start",
  left: "flex-start",
  middle: "center",
  center: "center",
  end: "flex-end",
  right: "flex-end",
};

export default function MotionPill({ props, emit }: AtomProps<"motion_pill">) {
  const clock = useMotionClock();
  const local = useMotionProgress({ durationMs: 1400, autoplay: false });
  const p = clamp(clock ? clock.progress : local.progress, 0, 1);

  const rawText = (text(props.text) || "Label").slice(0, 60);
  const icon = text(props.icon).slice(0, 2);
  const size = clamp(Math.round(num(props.size, 28)), 10, 120);
  const acc = color(props.accent, "var(--aurora-accent)");
  const ink = color(props.color, "var(--aurora-text)");
  const fill = props.fill ? color(props.fill, "") : "";
  const align = text(props.align, "start").toLowerCase();
  const justifyContent = ALIGN_JUSTIFY[align] ?? "flex-start";
  const href = safeUrl(props.href);

  const gradList = list(props.border_gradient);
  const bgA = gradList.length >= 2 ? color(gradList[0], "") : "";
  const bgB = gradList.length >= 2 ? color(gradList[1], "") : "";
  const hasGrad = Boolean(bgA && bgB);

  const glow = clamp(Math.round(num(props.glow, 0)), 0, 40);
  const solidBg = fill || "var(--aurora-panel)";
  const boxShadow = glow
    ? hasGrad
      ? `0 0 ${glow}px color-mix(in srgb, ${bgA} 55%, transparent), 0 0 ${glow * 2}px color-mix(in srgb, ${bgB} 35%, transparent)`
      : `0 0 ${glow}px color-mix(in srgb, ${acc} 60%, transparent)`
    : undefined;

  const segments = parseAccentRuns(rawText);
  const plainText = segments.map((s) => s.text).join("");

  const pillStyle: CSSProperties = {
    fontFamily: motionFontFamily("sans"),
    fontSize: `clamp(13px, 4vw, ${size}px)`,
    color: ink,
    opacity: p,
    transform: `translateY(${((1 - p) * 0.5).toFixed(3)}em)`,
    boxShadow,
    ...(hasGrad
      ? {
          border: "2px solid transparent",
          background: `linear-gradient(${solidBg}, ${solidBg}) padding-box, linear-gradient(90deg, ${bgA}, ${bgB}) border-box`,
        }
      : {
          border: "1px solid var(--aurora-line2)",
          background: fill || "var(--aurora-glass2)",
        }),
  };

  const inner = (
    <>
      <span className="sr-only">{plainText}</span>
      <span aria-hidden="true" className="inline-flex items-center gap-[0.55em]">
        {icon ? <span style={{ color: acc }}>{icon}</span> : null}
        <span>
          {segments.map((seg, i) =>
            seg.accent ? (
              <span key={i} style={{ color: acc }}>
                {seg.text}
              </span>
            ) : (
              <span key={i}>{seg.text}</span>
            ),
          )}
        </span>
      </span>
    </>
  );

  const pillClasses =
    "inline-flex max-w-full items-center gap-[0.55em] rounded-full px-[1.3em] py-[0.55em] font-semibold leading-[1.1] whitespace-normal transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]";

  const pill = (
    <div data-a2ui-motion className="flex w-full min-w-0" style={{ justifyContent }}>
      {href && href !== "#" ? (
        <a
          href={href}
          target={/^https:/i.test(href) ? "_blank" : undefined}
          rel={/^https:/i.test(href) ? "noopener noreferrer" : undefined}
          onClick={() => emit("press")}
          className={`${pillClasses} cursor-pointer no-underline hover:opacity-90`}
          style={pillStyle}
        >
          {inner}
        </a>
      ) : (
        <button
          type="button"
          onClick={() => emit("press")}
          className={`${pillClasses} cursor-pointer`}
          style={pillStyle}
        >
          {inner}
        </button>
      )}
    </div>
  );

  if (clock?.controlled) {
    return pill;
  }

  return (
    <AtomCard bodyClassName="flex flex-col gap-3">
      <div className="py-1">{pill}</div>
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label="Pill animation progress"
      />
    </AtomCard>
  );
}
