"use client";

import { useState } from "react";
import { AtomCard, EmptyNote, list, optNum, text, type AtomProps } from "../shared";

interface VennRegion {
  id: string;
  label: string;
  items: string[];
  x: number;
  y: number;
  maxVisible: number;
}

function cleanItems(raw: unknown, maxRead = 12): string[] {
  return list(raw)
    .map((item) => text(item).trim())
    .filter(Boolean)
    .slice(0, maxRead);
}

function truncateLabel(s: string, max = 22): string {
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

export default function VennDiagram({ props }: AtomProps<"venn_diagram">) {
  const title = text(props.title).trim();
  const nameA = text(props.set_a_name).trim();
  const nameB = text(props.set_b_name).trim();
  const nameC = text(props.set_c_name).trim();
  const isThree = Boolean(nameC);
  const version = optNum(props.version);

  const [activeRegionId, setActiveRegionId] = useState<string | null>(null);

  if (!nameA && !nameB) {
    return <EmptyNote>Provide at least two set names for the Venn diagram.</EmptyNote>;
  }

  const labelA = nameA || "Set A";
  const labelB = nameB || "Set B";
  const labelC = nameC || "Set C";

  const onlyA = cleanItems(props.set_a_exclusive);
  const onlyB = cleanItems(props.set_b_exclusive);
  const interAB = cleanItems(props.intersection);
  const onlyC = cleanItems(props.set_c_exclusive);
  const interAC = cleanItems(props.intersection_ac);
  const interBC = cleanItems(props.intersection_bc);
  const interABC = cleanItems(props.intersection_abc);

  const regions: VennRegion[] = isThree
    ? [
        { id: "a", label: `Only ${labelA}`, items: onlyA, x: 148, y: 155, maxVisible: 4 },
        { id: "b", label: `Only ${labelB}`, items: onlyB, x: 452, y: 155, maxVisible: 4 },
        { id: "c", label: `Only ${labelC}`, items: onlyC, x: 300, y: 382, maxVisible: 4 },
        { id: "ab", label: `${labelA} & ${labelB}`, items: interAB, x: 300, y: 136, maxVisible: 3 },
        { id: "ac", label: `${labelA} & ${labelC}`, items: interAC, x: 208, y: 274, maxVisible: 3 },
        { id: "bc", label: `${labelB} & ${labelC}`, items: interBC, x: 392, y: 274, maxVisible: 3 },
        { id: "abc", label: "All three", items: interABC, x: 300, y: 226, maxVisible: 3 },
      ]
    : [
        { id: "a", label: `Only ${labelA}`, items: onlyA, x: 146, y: 180, maxVisible: 5 },
        { id: "ab", label: `${labelA} & ${labelB}`, items: interAB, x: 300, y: 180, maxVisible: 5 },
        { id: "b", label: `Only ${labelB}`, items: onlyB, x: 454, y: 180, maxVisible: 5 },
      ];

  const activeRegion = regions.find((r) => r.id === activeRegionId) ?? null;

  const ariaLabel = isThree
    ? `Venn diagram of ${labelA}, ${labelB}, and ${labelC}. ${regions.map((r) => `${r.label}: ${r.items.length}`).join(". ")}.`
    : `Venn diagram of ${labelA} and ${labelB}. ${regions.map((r) => `${r.label}: ${r.items.length}`).join(". ")}.`;

  return (
    <AtomCard title={title || undefined} bodyClassName="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-semibold">
        <span className="inline-flex items-center gap-1.5 text-[var(--aurora-text)]">
          <span aria-hidden className="size-2.5 rounded-full bg-[var(--aurora-c2)]" />
          {labelA}
        </span>
        {isThree ? (
          <span className="inline-flex items-center gap-1.5 text-[var(--aurora-text)]">
            <span aria-hidden className="size-2.5 rounded-full bg-[var(--aurora-c3)]" />
            {labelC}
          </span>
        ) : null}
        <span className="inline-flex items-center gap-1.5 text-[var(--aurora-text)]">
          <span aria-hidden className="size-2.5 rounded-full bg-[var(--aurora-c4)]" />
          {labelB}
        </span>
      </div>

      <svg
        role="img"
        aria-label={ariaLabel}
        viewBox={isThree ? "0 0 600 460" : "0 0 600 330"}
        className="mx-auto block h-auto w-full max-w-[600px]"
      >
        {isThree ? (
          <>
            <circle
              cx={218}
              cy={178}
              r={132}
              fill="var(--aurora-c2)"
              fillOpacity={0.18}
              stroke="var(--aurora-c2)"
              strokeWidth={2}
            />
            <circle
              cx={382}
              cy={178}
              r={132}
              fill="var(--aurora-c4)"
              fillOpacity={0.18}
              stroke="var(--aurora-c4)"
              strokeWidth={2}
            />
            <circle
              cx={300}
              cy={306}
              r={132}
              fill="var(--aurora-c3)"
              fillOpacity={0.18}
              stroke="var(--aurora-c3)"
              strokeWidth={2}
            />
          </>
        ) : (
          <>
            <circle
              cx={214}
              cy={172}
              r={134}
              fill="var(--aurora-c2)"
              fillOpacity={0.2}
              stroke="var(--aurora-c2)"
              strokeWidth={2}
            />
            <circle
              cx={386}
              cy={172}
              r={134}
              fill="var(--aurora-c4)"
              fillOpacity={0.2}
              stroke="var(--aurora-c4)"
              strokeWidth={2}
            />
          </>
        )}

        {regions.map((region) => {
          const shown =
            region.items.length <= region.maxVisible
              ? region.items
              : region.items.slice(0, region.maxVisible - 1);
          const overflow = region.items.length - shown.length;
          const totalLines = shown.length + (overflow > 0 ? 1 : 0);
          const lineHeight = 16;
          const startY = region.y - ((totalLines - 1) * lineHeight) / 2;
          const isHighlighted = activeRegionId === region.id;

          return (
            <g
              key={region.id}
              onMouseEnter={() => setActiveRegionId(region.id)}
              onMouseLeave={() => setActiveRegionId((prev) => (prev === region.id ? null : prev))}
              className="cursor-pointer"
            >
              <title>{`${region.label}: ${region.items.join(", ") || "none"}`}</title>
              {shown.map((item, idx) => (
                <text
                  key={idx}
                  x={region.x}
                  y={startY + idx * lineHeight}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="var(--aurora-text)"
                  fontSize={isThree ? 11.5 : 12.5}
                  fontWeight={isHighlighted ? 700 : 500}
                >
                  {truncateLabel(item, isThree ? 16 : 20)}
                </text>
              ))}
              {overflow > 0 ? (
                <text
                  x={region.x}
                  y={startY + shown.length * lineHeight}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="var(--aurora-text3)"
                  fontSize={11}
                  fontStyle="italic"
                >
                  +{overflow} more
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap gap-1.5">
        {regions
          .filter((r) => r.items.length > 0)
          .map((r) => {
            const active = activeRegionId === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveRegionId(active ? null : r.id)}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                  active
                    ? "border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-accent)]"
                    : "border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:border-[var(--aurora-line2)]"
                }`}
              >
                {r.label} ({r.items.length})
              </button>
            );
          })}
      </div>

      {activeRegion ? (
        <div className="rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3.5 py-2.5 text-[12px]">
          <div className="font-semibold text-[var(--aurora-text)]">{activeRegion.label}</div>
          <div className="mt-1 text-[var(--aurora-text2)]">
            {activeRegion.items.length ? activeRegion.items.join(" · ") : "No items in this region."}
          </div>
        </div>
      ) : null}

      {version !== undefined && version > 1 ? (
        <p className="text-[11px] text-[var(--aurora-text3)]">
          Rendered using venn_diagram v1 layout (requested version {version}).
        </p>
      ) : null}
    </AtomCard>
  );
}
