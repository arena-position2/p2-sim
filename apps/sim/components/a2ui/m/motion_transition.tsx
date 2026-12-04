"use client";

import { AtomBlocks } from "../shared/blocks";
import { AtomCard, clamp, EmptyNote, isRec, list, text, type AtomProps } from "../shared";
import { MotionControls, useMotionClock, useMotionProgress } from "./_m2-motion";

const FORBIDDEN_KEYS = new Set(["__proto__", "prototype", "constructor"]);

function deepClone(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(deepClone);
  if (isRec(val)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val)) {
      if (!FORBIDDEN_KEYS.has(k)) out[k] = deepClone(v);
    }
    return out;
  }
  return val;
}

function parsePointer(path: string): string[] | null {
  if (path === "") return [];
  if (!path.startsWith("/")) return null;
  const parts = path
    .slice(1)
    .split("/")
    .map((p) => p.replace(/~1/g, "/").replace(/~0/g, "~"));
  if (parts.some((p) => FORBIDDEN_KEYS.has(p))) return null;
  return parts;
}

function getAt(root: unknown, parts: string[]): unknown {
  let cur: unknown = root;
  for (const part of parts) {
    if (Array.isArray(cur)) {
      const idx = Number(part);
      if (!Number.isInteger(idx) || idx < 0 || idx >= cur.length) return undefined;
      cur = cur[idx];
    } else if (isRec(cur) && Object.hasOwn(cur, part)) {
      cur = cur[part];
    } else {
      return undefined;
    }
  }
  return cur;
}

function applyJsonPatch(source: Record<string, unknown>, ops: unknown[]): Record<string, unknown> | null {
  const doc = deepClone(source) as Record<string, unknown>;
  for (const rawOp of ops.slice(0, 500)) {
    if (!isRec(rawOp)) return null;
    const op = text(rawOp.op);
    const parts = parsePointer(text(rawOp.path));
    if (!parts || !parts.length) return null;
    const parent = getAt(doc, parts.slice(0, -1));
    const leaf = parts[parts.length - 1];
    if (!parent || typeof parent !== "object") return null;

    if (op === "add" || op === "replace") {
      if (Array.isArray(parent)) {
        if (leaf === "-" && op === "add") {
          parent.push(deepClone(rawOp.value));
        } else {
          const idx = Number(leaf);
          if (!Number.isInteger(idx) || idx < 0 || idx > parent.length) return null;
          if (op === "add") parent.splice(idx, 0, deepClone(rawOp.value));
          else if (idx < parent.length) parent[idx] = deepClone(rawOp.value);
          else return null;
        }
      } else if (isRec(parent)) {
        if (op === "replace" && !Object.hasOwn(parent, leaf)) return null;
        parent[leaf] = deepClone(rawOp.value);
      }
    } else if (op === "remove") {
      if (Array.isArray(parent)) {
        const idx = Number(leaf);
        if (!Number.isInteger(idx) || idx < 0 || idx >= parent.length) return null;
        parent.splice(idx, 1);
      } else if (isRec(parent) && Object.hasOwn(parent, leaf)) {
        delete parent[leaf];
      } else {
        return null;
      }
    } else if (op === "copy" || op === "move") {
      const fromParts = parsePointer(text(rawOp.from));
      if (!fromParts || !fromParts.length) return null;
      const val = getAt(doc, fromParts);
      if (val === undefined) return null;
      if (op === "move") {
        const fp = getAt(doc, fromParts.slice(0, -1));
        const fl = fromParts[fromParts.length - 1];
        if (Array.isArray(fp)) fp.splice(Number(fl), 1);
        else if (isRec(fp)) delete fp[fl];
      }
      if (Array.isArray(parent)) {
        const idx = leaf === "-" ? parent.length : Number(leaf);
        parent.splice(idx, 0, deepClone(val));
      } else if (isRec(parent)) {
        parent[leaf] = deepClone(val);
      }
    } else if (op === "test") {
      if (JSON.stringify(getAt(doc, parts)) !== JSON.stringify(rawOp.value)) return null;
    } else {
      return null;
    }
  }
  return doc;
}

export default function MotionTransition({ props }: AtomProps<"motion_transition">) {
  const clock = useMotionClock();
  const local = useMotionProgress({ durationMs: 1800, autoplay: false });
  const p = clamp(clock ? clock.progress : local.progress, 0, 1);

  const fromBlock = isRec(props.from) ? props.from : null;
  let toBlock: Record<string, unknown> | null = isRec(props.to) ? props.to : null;

  if (!toBlock && fromBlock && Array.isArray(props.patch)) {
    toBlock = applyJsonPatch(fromBlock, list(props.patch)) ?? fromBlock;
  }

  if (!toBlock && !fromBlock) {
    return clock?.controlled ? null : (
      <AtomCard>
        <EmptyNote>Transition requires a target block.</EmptyNote>
      </AtomCard>
    );
  }

  const effectiveTo = toBlock ?? fromBlock;
  const showMorph = Boolean(fromBlock && effectiveTo && p < 0.999 && !local.reducedMotion);
  const fromOpacity = clamp(1 - p * 1.4, 0, 1);
  const toOpacity = clamp((p - 0.15) * 1.25, 0, 1);

  const stage = (
    <div data-a2ui-motion className="relative grid w-full min-w-0">
      {effectiveTo ? (
        <div
          className="col-start-1 row-start-1 min-w-0"
          style={
            showMorph
              ? {
                  opacity: toOpacity,
                  transform: `scale(${(0.96 + 0.04 * p).toFixed(3)})`,
                }
              : undefined
          }
        >
          <AtomBlocks blocks={[effectiveTo]} />
        </div>
      ) : null}
      {showMorph && fromBlock ? (
        <div
          aria-hidden="true"
          className="pointer-events-none col-start-1 row-start-1 min-w-0"
          style={{
            opacity: fromOpacity,
            transform: `scale(${(1 + 0.03 * p).toFixed(3)})`,
          }}
        >
          <AtomBlocks blocks={[fromBlock]} />
        </div>
      ) : null}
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
        label="Transition progress"
      />
    </AtomCard>
  );
}
