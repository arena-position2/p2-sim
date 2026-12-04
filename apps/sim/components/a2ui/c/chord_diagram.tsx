"use client";

import { useMemo, useState } from "react";
import {
  AtomCard,
  bool,
  EmptyNote,
  list,
  num,
  seriesColor,
  text,
  type AtomProps,
} from "../shared";
import { compact } from "../shared/chart";

interface GroupArc {
  index: number;
  startAngle: number;
  endAngle: number;
  value: number;
  outTotal: number;
  inTotal: number;
}

interface ChordRibbon {
  source: { index: number; startAngle: number; endAngle: number; value: number };
  target: { index: number; startAngle: number; endAngle: number; value: number };
}

const TAU = Math.PI * 2;
const INNER_R = 175;
const OUTER_R = 195;
const RIBBON_R = 170;
const LABEL_R = 208;
const MAX_GROUPS = 12;

function polar(r: number, angle: number): [number, number] {
  return [r * Math.sin(angle), -r * Math.cos(angle)];
}

function arcPath(a0: number, a1: number, rIn: number, rOut: number): string {
  const [x0, y0] = polar(rOut, a0);
  const [x1, y1] = polar(rOut, a1);
  const [x2, y2] = polar(rIn, a1);
  const [x3, y3] = polar(rIn, a0);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${x0.toFixed(2)},${y0.toFixed(2)} A${rOut},${rOut} 0 ${large} 1 ${x1.toFixed(2)},${y1.toFixed(2)} L${x2.toFixed(2)},${y2.toFixed(2)} A${rIn},${rIn} 0 ${large} 0 ${x3.toFixed(2)},${y3.toFixed(2)} Z`;
}

function ribbonPath(chord: ChordRibbon, r: number, directed: boolean): string {
  const { source, target } = chord;
  const sa0 = source.startAngle;
  const sa1 = source.endAngle;
  const ta0 = target.startAngle;
  const ta1 = target.endAngle;

  const [sx0, sy0] = polar(r, sa0);
  const [sx1, sy1] = polar(r, sa1);
  const sLarge = sa1 - sa0 > Math.PI ? 1 : 0;

  if (directed) {
    const tMid = (ta0 + ta1) / 2;
    const headLen = Math.min(12, Math.max(5, (ta1 - ta0) * r * 0.6));
    const rTip = r;
    const rBase = r - headLen;
    const [txTip, tyTip] = polar(rTip, tMid);
    const [tx0, ty0] = polar(rBase, ta0);
    const [tx1, ty1] = polar(rBase, ta1);
    return (
      `M${sx0.toFixed(2)},${sy0.toFixed(2)}` +
      ` A${r},${r} 0 ${sLarge} 1 ${sx1.toFixed(2)},${sy1.toFixed(2)}` +
      ` Q0,0 ${tx0.toFixed(2)},${ty0.toFixed(2)}` +
      ` L${txTip.toFixed(2)},${tyTip.toFixed(2)}` +
      ` L${tx1.toFixed(2)},${ty1.toFixed(2)}` +
      ` Q0,0 ${sx0.toFixed(2)},${sy0.toFixed(2)} Z`
    );
  }

  const [tx0, ty0] = polar(r, ta0);
  const [tx1, ty1] = polar(r, ta1);
  const tLarge = ta1 - ta0 > Math.PI ? 1 : 0;

  if (source.index === target.index) {
    return (
      `M${sx0.toFixed(2)},${sy0.toFixed(2)}` +
      ` A${r},${r} 0 ${sLarge} 1 ${sx1.toFixed(2)},${sy1.toFixed(2)}` +
      ` Q0,0 ${sx0.toFixed(2)},${sy0.toFixed(2)} Z`
    );
  }

  return (
    `M${sx0.toFixed(2)},${sy0.toFixed(2)}` +
    ` A${r},${r} 0 ${sLarge} 1 ${sx1.toFixed(2)},${sy1.toFixed(2)}` +
    ` Q0,0 ${tx0.toFixed(2)},${ty0.toFixed(2)}` +
    ` A${r},${r} 0 ${tLarge} 1 ${tx1.toFixed(2)},${ty1.toFixed(2)}` +
    ` Q0,0 ${sx0.toFixed(2)},${sy0.toFixed(2)} Z`
  );
}

function computeChordLayout(mat: number[][], directed: boolean): { groups: GroupArc[]; chords: ChordRibbon[] } {
  const n = mat.length;
  const outTotals = Array.from({ length: n }, () => 0);
  const inTotals = Array.from({ length: n }, () => 0);
  const groupTotals = Array.from({ length: n }, () => 0);

  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const v = mat[i][j];
      outTotals[i] += v;
      inTotals[j] += v;
    }
  }

  let grandTotal = 0;
  for (let i = 0; i < n; i += 1) {
    groupTotals[i] = directed ? outTotals[i] + inTotals[i] : outTotals[i];
    grandTotal += groupTotals[i];
  }

  const activeCount = groupTotals.filter((v) => v > 0).length;
  const padAngle = activeCount > 1 ? Math.min(0.06, (TAU * 0.14) / activeCount) : 0;
  const k = grandTotal > 0 ? Math.max(0, TAU - padAngle * activeCount) / grandTotal : 0;

  const groups: GroupArc[] = [];
  const subStarts: number[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => 0));
  const subEnds: number[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => 0));
  const inSubStarts: number[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => 0));
  const inSubEnds: number[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => 0));

  let angle = 0;
  for (let i = 0; i < n; i += 1) {
    const startAngle = angle;
    const outOrder = Array.from({ length: n }, (_, j) => j).sort((a, b) => mat[i][b] - mat[i][a]);
    for (const j of outOrder) {
      subStarts[i][j] = angle;
      angle += mat[i][j] * k;
      subEnds[i][j] = angle;
    }
    if (directed) {
      const inOrder = Array.from({ length: n }, (_, j) => j).sort((a, b) => mat[b][i] - mat[a][i]);
      for (const j of inOrder) {
        inSubStarts[j][i] = angle;
        angle += mat[j][i] * k;
        inSubEnds[j][i] = angle;
      }
    }
    const endAngle = angle;
    groups.push({
      index: i,
      startAngle,
      endAngle,
      value: groupTotals[i],
      outTotal: outTotals[i],
      inTotal: inTotals[i],
    });
    if (groupTotals[i] > 0) angle += padAngle;
  }

  const chords: ChordRibbon[] = [];
  if (directed) {
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        if (mat[i][j] > 0) {
          chords.push({
            source: { index: i, startAngle: subStarts[i][j], endAngle: subEnds[i][j], value: mat[i][j] },
            target: { index: j, startAngle: inSubStarts[i][j], endAngle: inSubEnds[i][j], value: mat[i][j] },
          });
        }
      }
    }
  } else {
    for (let i = 0; i < n; i += 1) {
      for (let j = i; j < n; j += 1) {
        const vij = mat[i][j];
        const vji = mat[j][i];
        if (vij > 0 || vji > 0) {
          const sFirst = vij >= vji;
          const sIdx = sFirst ? i : j;
          const tIdx = sFirst ? j : i;
          chords.push({
            source: {
              index: sIdx,
              startAngle: subStarts[sIdx][tIdx],
              endAngle: subEnds[sIdx][tIdx],
              value: mat[sIdx][tIdx],
            },
            target: {
              index: tIdx,
              startAngle: subStarts[tIdx][sIdx],
              endAngle: subEnds[tIdx][sIdx],
              value: mat[tIdx][sIdx],
            },
          });
        }
      }
    }
  }

  return { groups, chords };
}

export default function ChordDiagram({ props }: AtomProps<"chord_diagram">) {
  const title = text(props.title).slice(0, 80);
  const unit = text(props.unit).slice(0, 12);
  const directed = bool(props.directed, false);
  const [hoveredGroup, setHoveredGroup] = useState<number | null>(null);
  const [hoveredChord, setHoveredChord] = useState<number | null>(null);

  const parsed = useMemo(() => {
    const rawGroups = Array.isArray(props.groups) ? props.groups : list(props.groups);
    const notes: string[] = [];
    if (rawGroups.length < 2) {
      return { error: "A chord diagram needs at least 2 groups.", names: [] as string[], mat: [] as number[][], notes };
    }
    const truncated = rawGroups.length > MAX_GROUPS;
    if (truncated) {
      notes.push(`Showing the first ${MAX_GROUPS} of ${rawGroups.length} groups.`);
    }
    const names = rawGroups.slice(0, MAX_GROUPS).map((g, i) => {
      const s = typeof g === "string" || typeof g === "number" ? String(g).trim() : "";
      return (s || `Group ${i + 1}`).slice(0, 20);
    });
    const n = names.length;
    const rawMatrix = props.matrix;
    if (!Array.isArray(rawMatrix) || rawMatrix.length < n) {
      return {
        error: "A chord diagram needs a square matrix with one row per group.",
        names,
        mat: [] as number[][],
        notes,
      };
    }

    let badCells = 0;
    const mat: number[][] = [];
    for (let i = 0; i < n; i += 1) {
      const row = rawMatrix[i];
      if (!Array.isArray(row) || row.length < n) {
        return {
          error: "A chord diagram needs a square matrix with one row per group.",
          names,
          mat: [] as number[][],
          notes,
        };
      }
      const cleanRow: number[] = [];
      for (let j = 0; j < n; j += 1) {
        const val = num(row[j], Number.NaN);
        if (!Number.isFinite(val) || val < 0) {
          badCells += 1;
          cleanRow.push(0);
        } else {
          cleanRow.push(val);
        }
      }
      mat.push(cleanRow);
    }

    if (badCells > 0) {
      notes.push(`${badCells} negative or non-numeric cell${badCells === 1 ? "" : "s"} treated as 0.`);
    }

    const total = mat.reduce((acc, r) => acc + r.reduce((s, v) => s + v, 0), 0);
    if (total <= 0) {
      return { error: "Every flow is 0, so there is nothing to draw.", names, mat, notes };
    }

    return { error: "", names, mat, notes, total };
  }, [props.groups, props.matrix]);

  const layout = useMemo(() => {
    if (parsed.error || !parsed.mat.length) return null;
    return computeChordLayout(parsed.mat, directed);
  }, [parsed, directed]);

  const fmt = (v: number) => `${compact(v)}${unit ? ` ${unit}` : ""}`;

  if (parsed.error || !layout) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>{parsed.error || "Unable to render chord diagram"}</EmptyNote>
      </AtomCard>
    );
  }

  const activeChord = hoveredChord !== null ? layout.chords[hoveredChord] : null;
  const activeGroup = hoveredGroup !== null ? layout.groups[hoveredGroup] : null;

  return (
    <AtomCard
      title={title || undefined}
      subtitle={
        activeChord
          ? directed
            ? `${parsed.names[activeChord.source.index]} → ${parsed.names[activeChord.target.index]}: ${fmt(activeChord.source.value)}`
            : `${parsed.names[activeChord.source.index]} ↔ ${parsed.names[activeChord.target.index]}: ${fmt(activeChord.source.value)} / ${fmt(activeChord.target.value)}`
          : activeGroup
            ? `${parsed.names[activeGroup.index]}: sends ${fmt(activeGroup.outTotal)}, receives ${fmt(activeGroup.inTotal)}`
            : `${parsed.names.length} groups · total flow ${fmt(parsed.total ?? 0)}`
      }
      bodyClassName="flex flex-col items-center gap-3"
    >
      <div className="w-full max-w-[460px]">
        <svg
          viewBox="-275 -275 550 550"
          className="block h-auto w-full"
          role="img"
          aria-label={`${directed ? "Directed chord diagram" : "Chord diagram"} of ${parsed.names.length} groups, total flow ${fmt(parsed.total ?? 0)}`}
        >
          <g>
            {layout.chords.map((chord, idx) => {
              const col = seriesColor(chord.source.index);
              const dimmed =
                (hoveredChord !== null && hoveredChord !== idx) ||
                (hoveredGroup !== null &&
                  chord.source.index !== hoveredGroup &&
                  chord.target.index !== hoveredGroup);
              const tip = directed
                ? `${parsed.names[chord.source.index]} → ${parsed.names[chord.target.index]}: ${fmt(chord.source.value)}`
                : `${parsed.names[chord.source.index]} → ${parsed.names[chord.target.index]}: ${fmt(chord.source.value)} (${parsed.names[chord.target.index]} → ${parsed.names[chord.source.index]}: ${fmt(chord.target.value)})`;

              return (
                <path
                  key={idx}
                  d={ribbonPath(chord, RIBBON_R, directed)}
                  fill={col}
                  fillOpacity={dimmed ? 0.12 : hoveredChord === idx ? 0.85 : 0.52}
                  stroke={col}
                  strokeWidth={hoveredChord === idx ? 1.2 : 0.5}
                  className="cursor-pointer transition-opacity duration-150"
                  onMouseEnter={() => setHoveredChord(idx)}
                  onMouseLeave={() => setHoveredChord(null)}
                >
                  <title>{tip}</title>
                </path>
              );
            })}
          </g>
          <g>
            {layout.groups.map((group) => {
              if (group.endAngle <= group.startAngle) return null;
              const col = seriesColor(group.index);
              const mid = (group.startAngle + group.endAngle) / 2;
              const [lx, ly] = polar(LABEL_R, mid);
              const rightSide = Math.sin(mid) >= 0;
              const deg = (mid * 180) / Math.PI - (rightSide ? 90 : 270);
              const dimmed = hoveredGroup !== null && hoveredGroup !== group.index;

              return (
                <g
                  key={group.index}
                  className="cursor-pointer transition-opacity duration-150"
                  opacity={dimmed ? 0.45 : 1}
                  onMouseEnter={() => setHoveredGroup(group.index)}
                  onMouseLeave={() => setHoveredGroup(null)}
                >
                  <path
                    d={arcPath(group.startAngle, group.endAngle, INNER_R, OUTER_R)}
                    fill={col}
                  >
                    <title>
                      {`${parsed.names[group.index]}: sends ${fmt(group.outTotal)}, receives ${fmt(group.inTotal)}`}
                    </title>
                  </path>
                  {group.endAngle - group.startAngle > 0.14 ? (
                    <text
                      x={lx}
                      y={ly}
                      textAnchor={rightSide ? "start" : "end"}
                      dominantBaseline="central"
                      transform={`rotate(${deg.toFixed(1)}, ${lx.toFixed(1)}, ${ly.toFixed(1)})`}
                      className="pointer-events-none fill-[var(--aurora-text)] text-[11px] font-semibold"
                    >
                      {parsed.names[group.index]}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className="flex w-full flex-wrap justify-center gap-x-4 gap-y-1.5 text-[12px] text-[var(--aurora-text2)]">
        {parsed.names.map((name, idx) => (
          <button
            key={idx}
            type="button"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-1 py-0.5 transition-opacity hover:text-[var(--aurora-text)]"
            style={{ opacity: hoveredGroup !== null && hoveredGroup !== idx ? 0.45 : 1 }}
            onMouseEnter={() => setHoveredGroup(idx)}
            onMouseLeave={() => setHoveredGroup(null)}
          >
            <span
              aria-hidden
              className="size-2.5 shrink-0 rounded-xs"
              style={{ background: seriesColor(idx) }}
            />
            <span>{name}</span>
          </button>
        ))}
      </div>

      {parsed.notes.length ? (
        <p className="text-[11px] text-[var(--aurora-text3)]">{parsed.notes.join(" ")}</p>
      ) : null}
    </AtomCard>
  );
}
