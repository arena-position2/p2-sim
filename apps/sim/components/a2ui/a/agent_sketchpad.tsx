"use client";

import { RotateCcw } from "lucide-react";
import { createElement, useState, type ReactNode } from "react";
import {
  AtomCard,
  color,
  EmptyNote,
  isRec,
  list,
  MotionStyles,
  Pill,
  text,
  type AtomProps,
} from "../shared";

const MAX_STROKES = 250;
const MAX_MARKUP_CHARS = 4096;

const ALLOWED_TAGS = new Set([
  "circle",
  "ellipse",
  "rect",
  "line",
  "polyline",
  "polygon",
  "path",
  "text",
  "g",
]);

const ATTR_MAP: Record<string, string> = {
  cx: "cx",
  cy: "cy",
  r: "r",
  rx: "rx",
  ry: "ry",
  x: "x",
  y: "y",
  width: "width",
  height: "height",
  x1: "x1",
  y1: "y1",
  x2: "x2",
  y2: "y2",
  points: "points",
  d: "d",
  fill: "fill",
  stroke: "stroke",
  "stroke-width": "strokeWidth",
  opacity: "opacity",
  "fill-opacity": "fillOpacity",
  "stroke-opacity": "strokeOpacity",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "font-size": "fontSize",
  "text-anchor": "textAnchor",
  "dominant-baseline": "dominantBaseline",
  transform: "transform",
};

const SAFE_TRANSFORM = /^(\s*(translate|rotate|scale|skewX|skewY|matrix)\(\s*[-+]?[\d.,\s]+\)\s*)+$/i;
const SAFE_VALUE = /^[a-zA-Z0-9\s.,+\-%#()]+$/;
const SAFE_VIEWBOX = /^\s*-?\d+(\.\d+)?\s+-?\d+(\.\d+)?\s+\d+(\.\d+)?\s+\d+(\.\d+)?\s*$/;
const BLOCKED_VALUE = /(javascript:|data:|expression\(|url\(|<|>)/i;

type ParsedNode = {
  tag: string;
  attrs: Record<string, string>;
  children: Array<ParsedNode | string>;
};

function sanitizeAttr(name: string, rawValue: string): [string, string] | null {
  const lower = name.toLowerCase();
  const reactName = ATTR_MAP[lower];
  if (!reactName) return null;
  const val = rawValue.trim();
  if (!val || BLOCKED_VALUE.test(val)) return null;

  if (lower === "transform") {
    return SAFE_TRANSFORM.test(val) ? [reactName, val] : null;
  }
  if (lower === "fill" || lower === "stroke") {
    if (val.toLowerCase() === "none" || val.toLowerCase() === "currentcolor") return [reactName, val];
    const safeCol = color(val, "");
    return safeCol ? [reactName, safeCol] : null;
  }
  if (lower === "stroke-linecap") {
    return /^(butt|round|square)$/.test(val) ? [reactName, val] : null;
  }
  if (lower === "stroke-linejoin") {
    return /^(miter|round|bevel)$/.test(val) ? [reactName, val] : null;
  }
  if (lower === "text-anchor") {
    return /^(start|middle|end)$/.test(val) ? [reactName, val] : null;
  }
  if (lower === "dominant-baseline") {
    return /^(auto|middle|central|hanging|alphabetic)$/.test(val) ? [reactName, val] : null;
  }
  return SAFE_VALUE.test(val) ? [reactName, val] : null;
}

/** Parses one strictly allowlisted SVG element (with nested `<g>` or `<text>` children) without DOMParser/innerHTML. */
function parseSafeSvgElement(markup: string): ParsedNode | null {
  if (!markup || markup.length > MAX_MARKUP_CHARS) return null;
  const src = markup.trim();
  if (!src.startsWith("<")) return null;

  let pos = 0;

  const parseNode = (depth: number): ParsedNode | null => {
    if (depth > 8 || pos >= src.length || src[pos] !== "<") return null;
    if (src.startsWith("</", pos) || src.startsWith("<!", pos) || src.startsWith("<?", pos)) return null;
    pos += 1;

    const tagMatch = /^[a-zA-Z][a-zA-Z0-9-]*/.exec(src.slice(pos));
    if (!tagMatch) return null;
    const tag = tagMatch[0].toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return null;
    pos += tagMatch[0].length;

    const attrs: Record<string, string> = {};
    while (pos < src.length) {
      while (pos < src.length && /\s/.test(src[pos])) pos += 1;
      if (src.startsWith("/>", pos)) {
        pos += 2;
        return { tag, attrs, children: [] };
      }
      if (src[pos] === ">") {
        pos += 1;
        break;
      }
      const attrMatch = /^([a-zA-Z][a-zA-Z0-9-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/.exec(src.slice(pos));
      if (!attrMatch) return null;
      pos += attrMatch[0].length;
      const sanitized = sanitizeAttr(attrMatch[1], attrMatch[2] ?? attrMatch[3] ?? "");
      if (sanitized) attrs[sanitized[0]] = sanitized[1];
    }

    const children: Array<ParsedNode | string> = [];
    while (pos < src.length) {
      if (src.startsWith("</", pos)) {
        const closeMatch = /^<\/([a-zA-Z][a-zA-Z0-9-]*)\s*>/.exec(src.slice(pos));
        if (!closeMatch || closeMatch[1].toLowerCase() !== tag) return null;
        pos += closeMatch[0].length;
        return { tag, attrs, children };
      }
      if (src[pos] === "<") {
        if (tag !== "g") return null;
        const child = parseNode(depth + 1);
        if (!child) return null;
        children.push(child);
      } else {
        const nextLt = src.indexOf("<", pos);
        if (nextLt === -1) return null;
        const chunk = src.slice(pos, nextLt);
        pos = nextLt;
        if (tag === "text" && chunk.trim()) children.push(chunk);
      }
    }
    return null;
  };

  const root = parseNode(0);
  if (!root) return null;
  if (src.slice(pos).trim().length > 0) return null;
  return root;
}

function renderNode(node: ParsedNode, key: string, animateLast: boolean): ReactNode {
  const props: Record<string, unknown> = { ...node.attrs, key };
  if (animateLast) {
    props.strokeDasharray = "1000";
    props.strokeDashoffset = "1000";
    props.style = { animation: "a2ui-draw 1.2s ease-out forwards" };
  }
  const renderedChildren = node.children.map((child, idx) =>
    typeof child === "string" ? child : renderNode(child, `${key}-${idx}`, false),
  );
  return createElement(node.tag, props, ...renderedChildren);
}

export default function AgentSketchpad({ props }: AtomProps<"agent_sketchpad">) {
  const rawViewBox = text(props.viewBox, "0 0 400 200");
  const viewBox = SAFE_VIEWBOX.test(rawViewBox) ? rawViewBox.trim() : "0 0 400 200";
  const label = text(props.label);
  const [replayKey, setReplayKey] = useState(0);

  const parsedStrokes: Array<{ node: ParsedNode; label: string }> = [];
  const rawStrokes = list(props.strokes).slice(0, MAX_STROKES);

  for (const item of rawStrokes) {
    const markup = isRec(item) ? text(item.element) : typeof item === "string" ? item : "";
    if (!markup) continue;
    const parsed = parseSafeSvgElement(markup);
    if (parsed) {
      parsedStrokes.push({ node: parsed, label: isRec(item) ? text(item.label) : "" });
    }
  }

  return (
    <AtomCard
      title={label || undefined}
      actions={
        parsedStrokes.length > 0 ? (
          <div className="flex items-center gap-2">
            <Pill tone="neutral">{parsedStrokes.length} strokes</Pill>
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              aria-label="Replay last stroke"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2 py-1 text-[11px] font-medium text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
            >
              <RotateCcw className="size-3" aria-hidden />
              Replay
            </button>
          </div>
        ) : undefined
      }
    >
      <MotionStyles />
      {parsedStrokes.length === 0 ? (
        <EmptyNote>No valid SVG strokes to render.</EmptyNote>
      ) : (
        <div
          data-a2ui-motion
          className="overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-2"
        >
          <svg
            key={replayKey}
            viewBox={viewBox}
            role="img"
            aria-label={label || "Agent sketchpad drawing"}
            className="block h-auto w-full"
          >
            {parsedStrokes.map((entry, idx) =>
              renderNode(entry.node, `stroke-${idx}`, idx === parsedStrokes.length - 1),
            )}
          </svg>
        </div>
      )}
    </AtomCard>
  );
}
