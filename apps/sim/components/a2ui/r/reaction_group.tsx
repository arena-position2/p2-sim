"use client";

import { useState } from "react";
import { isRec, list, num, pick, text, type AtomProps } from "../shared";

const EMOJI_MAP: Record<string, { glyph: string; label: string }> = {
  thumbs_up: { glyph: "👍", label: "Thumbs up" },
  heart: { glyph: "❤️", label: "Heart" },
  rocket: { glyph: "🚀", label: "Rocket" },
  mind_blown: { glyph: "🤯", label: "Mind blown" },
  fire: { glyph: "🔥", label: "Fire" },
  clap: { glyph: "👏", label: "Clap" },
  party: { glyph: "🎉", label: "Party" },
};

interface ReactionItem {
  key: string;
  glyph: string;
  label: string;
  initialCount: number;
}

function parseReactions(raw: unknown): ReactionItem[] {
  const entries = list(raw);
  const source = entries.length ? entries : ["thumbs_up", "heart", "rocket", "mind_blown"];
  const out: ReactionItem[] = [];

  for (let i = 0; i < source.length; i += 1) {
    const item = source[i];
    if (isRec(item)) {
      const rawKey = pick(item, "key", "id", "emoji", "icon", "label");
      const mapped = EMOJI_MAP[rawKey.toLowerCase()];
      const glyph = mapped?.glyph || pick(item, "emoji", "glyph", "icon") || rawKey;
      if (!glyph) continue;
      out.push({
        key: `${rawKey || glyph}-${i}`,
        glyph,
        label: pick(item, "label", "name") || mapped?.label || glyph,
        initialCount: Math.max(0, Math.round(num(item.count, 0))),
      });
    } else {
      const s = text(item).trim();
      if (!s) continue;
      const mapped = EMOJI_MAP[s.toLowerCase()];
      out.push({
        key: `${s}-${i}`,
        glyph: mapped ? mapped.glyph : s,
        label: mapped ? mapped.label : s,
        initialCount: 0,
      });
    }
  }
  return out;
}

export default function ReactionGroup({ props, emit }: AtomProps<"reaction_group">) {
  const items = parseReactions(props.enabled_emojis);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  if (!items.length) return null;

  const react = (item: ReactionItem) => {
    const wasSelected = Boolean(selected[item.key]);
    setSelected((prev) => ({ ...prev, [item.key]: !wasSelected }));
    setCounts((prev) => ({
      ...prev,
      [item.key]: Math.max(0, (prev[item.key] ?? item.initialCount) + (wasSelected ? -1 : 1)),
    }));
    emit("press");
  };

  return (
    <div role="group" aria-label="Reactions" className="flex flex-wrap gap-2">
      {items.map((item) => {
        const active = Boolean(selected[item.key]);
        const count = counts[item.key] ?? item.initialCount;
        return (
          <button
            key={item.key}
            type="button"
            aria-pressed={active}
            aria-label={`${item.label}, ${count}`}
            onClick={() => react(item)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
              active
                ? "border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-accent)]"
                : "border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:border-[var(--aurora-line2)] hover:text-[var(--aurora-text)]"
            }`}
          >
            <span aria-hidden className="text-[15px] leading-none">
              {item.glyph}
            </span>
            <span className="font-mono text-[12px]">{count}</span>
          </button>
        );
      })}
    </div>
  );
}
