"use client";

import { useId, useMemo, useState } from "react";
import {
  AtomCard,
  clamp,
  EmptyNote,
  isRec,
  num,
  optNum,
  rec,
  text,
  type AtomProps,
} from "../shared";
import { compact } from "../shared/chart";
import {
  createProjector,
  getRegions,
  type GeoFrame,
  type ProjectionName,
  type RegionSetName,
} from "../shared/geo";

const VALID_SETS: RegionSetName[] = ["world-countries", "us-states", "europe-countries"];
const VALID_PROJS: ProjectionName[] = ["equal-earth", "mercator", "albers-usa"];

const CATEGORY_COLORS = [
  "var(--aurora-accent)",
  "var(--aurora-c2)",
  "var(--aurora-c3)",
  "var(--aurora-c4)",
  "var(--aurora-warn-text)",
  "var(--aurora-text2)",
];

const TOKEN_COLOR_MAP: Record<string, string> = {
  accent: "var(--aurora-accent)",
  accent2: "var(--aurora-c2)",
  text: "var(--aurora-text)",
  muted: "var(--aurora-text3)",
};

function sequentialColor(step: number, total: number, scheme: string): string {
  const base = scheme === "accent2" ? "var(--aurora-c2)" : "var(--aurora-accent)";
  const pct = Math.round(18 + (step / Math.max(1, total - 1)) * 78);
  return `color-mix(in srgb, ${base} ${pct}%, var(--aurora-panel))`;
}

function divergingColor(step: number, total: number): string {
  const mid = (total - 1) / 2;
  if (Math.abs(step - mid) < 0.01) return "var(--aurora-glass2)";
  const dist = Math.abs(step - mid) / Math.max(1, mid);
  const pct = Math.round(24 + dist * 70);
  const base = step < mid ? "var(--aurora-c2)" : "var(--aurora-accent)";
  return `color-mix(in srgb, ${base} ${pct}%, var(--aurora-panel))`;
}

function parseFrame(raw: unknown, proj: ProjectionName, notes: string[]): GeoFrame | undefined {
  if (!isRec(raw)) return undefined;
  if (proj === "albers-usa") {
    notes.push("frame is not supported with albers-usa; showing full map.");
    return undefined;
  }
  const lonMin = optNum(raw.lon_min);
  const lonMax = optNum(raw.lon_max);
  const latMin = optNum(raw.lat_min);
  const latMax = optNum(raw.lat_max);
  if (lonMin === undefined || lonMax === undefined || latMin === undefined || latMax === undefined) {
    notes.push("Invalid frame coordinates; showing full map.");
    return undefined;
  }
  const clLonMin = clamp(lonMin, -180, 180);
  const clLonMax = clamp(lonMax, -180, 180);
  let clLatMin = clamp(latMin, -85, 85);
  let clLatMax = clamp(latMax, -85, 85);
  if (clLonMin === clLonMax || clLatMin >= clLatMax) {
    notes.push("Frame bounds are empty; showing full map.");
    return undefined;
  }
  if (clLatMax - clLatMin < 1) {
    const mid = (clLatMin + clLatMax) / 2;
    clLatMin = clamp(mid - 0.5, -85, 84);
    clLatMax = clamp(mid + 0.5, -84, 85);
  }
  return { lonMin: clLonMin, lonMax: clLonMax, latMin: clLatMin, latMax: clLatMax };
}

export default function ChoroplethMap({ props }: AtomProps<"choropleth_map">) {
  const uid = useId().replace(/:/g, "");
  const title = text(props.title).slice(0, 80);
  const legendTitle = text(props.legend_title).slice(0, 60);
  const unitRaw = text(props.unit).slice(0, 12);
  const unitSuffix = unitRaw ? (unitRaw === "%" ? "%" : ` ${unitRaw}`) : "";

  const [hovered, setHovered] = useState<{ name: string; code: string; detail: string } | null>(null);

  const model = useMemo(() => {
    const rsetRaw = text(props.region_set) as RegionSetName;
    if (!VALID_SETS.includes(rsetRaw)) {
      return { error: "region_set must be world-countries, us-states, or europe-countries." };
    }
    const projRaw = text(props.projection) as ProjectionName | "";
    if (projRaw && !VALID_PROJS.includes(projRaw)) {
      return { error: "projection must be equal-earth, mercator, or albers-usa." };
    }
    if (projRaw === "albers-usa" && rsetRaw !== "us-states") {
      return { error: "albers-usa only works with region_set us-states." };
    }
    const proj: ProjectionName = projRaw || (rsetRaw === "us-states" ? "albers-usa" : "equal-earth");
    const rawValues = Array.isArray(props.values) ? props.values : [];
    if (!rawValues.length) {
      return { error: "values must be a list of 1 to 250 {id, value} entries." };
    }

    const notes: string[] = [];
    const valuesSlice = rawValues.slice(0, 250);
    if (rawValues.length > 250) {
      notes.push(`Only the first 250 of ${rawValues.length} values were used.`);
    }

    const regions = getRegions(rsetRaw);
    const regionSet = new Set(regions.map((r) => r.id));
    const frame = parseFrame(props.frame, proj, notes);
    const projector = createProjector(rsetRaw, proj, frame);

    const rawCategories = Array.isArray(props.categories)
      ? props.categories.map((c) => text(c).trim().slice(0, 40)).filter(Boolean).slice(0, 6)
      : [];

    if (rawCategories.length > 0) {
      const catColorOverrides = rec(props.category_colors);
      const catColors = rawCategories.map((cat, idx) => {
        const tok = text(catColorOverrides[cat]).toLowerCase();
        return TOKEN_COLOR_MAP[tok] ?? CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
      });
      const catMap = new Map<string, number>();
      let skipped = 0;
      for (const entry of valuesSlice) {
        if (!isRec(entry)) {
          skipped += 1;
          continue;
        }
        const id = text(entry.id).trim().toUpperCase();
        const cat = text(entry.value).trim();
        const catIdx = rawCategories.indexOf(cat);
        if (!id || !regionSet.has(id) || catIdx === -1) {
          skipped += 1;
          continue;
        }
        if (!catMap.has(id)) catMap.set(id, catIdx);
      }
      if (!catMap.size) {
        return { error: `No value matched a region and category in ${rsetRaw}.` };
      }
      if (skipped > 0) {
        notes.push(`${skipped} entr${skipped === 1 ? "y was" : "ies were"} skipped.`);
      }

      const paths = regions.map((region) => {
        const catIdx = catMap.get(region.id);
        return {
          id: region.id,
          name: region.name,
          d: projector.pathFor(region),
          fill: catIdx !== undefined ? catColors[catIdx] : `url(#${uid}-nodata)`,
          hasValue: catIdx !== undefined,
          detail: catIdx !== undefined ? rawCategories[catIdx] : "No data",
        };
      });

      const legend = rawCategories.map((cat, idx) => ({
        label: cat,
        fill: catColors[idx],
      }));

      return {
        error: "",
        width: projector.width,
        height: projector.height,
        paths,
        legend,
        nodataCount: regions.length - catMap.size,
        valuedCount: catMap.size,
        totalCount: regions.length,
        nodataNames: regions.filter((r) => !catMap.has(r.id)).map((r) => r.name),
        notes,
        framed: Boolean(frame),
      };
    }

    const scaleObj = rec(props.scale);
    const kind = text(scaleObj.kind, "sequential") === "diverging" ? "diverging" : "sequential";
    const scheme = text(scaleObj.scheme, "accent");
    const rawSteps = optNum(props.steps);
    const steps = rawSteps !== undefined ? clamp(Math.round(rawSteps), 3, 9) : 5;

    const valMap = new Map<string, number>();
    let skipped = 0;
    const unknown: string[] = [];

    for (const entry of valuesSlice) {
      if (!isRec(entry)) {
        skipped += 1;
        continue;
      }
      const id = text(entry.id).trim().toUpperCase();
      const v = num(entry.value, Number.NaN);
      if (!id || !Number.isFinite(v) || Math.abs(v) > 1e15) {
        skipped += 1;
        continue;
      }
      if (!regionSet.has(id)) {
        unknown.push(id);
        continue;
      }
      if (!valMap.has(id)) valMap.set(id, v);
    }

    if (skipped > 0) {
      notes.push(`${skipped} entr${skipped === 1 ? "y was" : "ies were"} skipped.`);
    }
    if (unknown.length > 0) {
      notes.push(`Not in map: ${unknown.slice(0, 6).join(", ")}${unknown.length > 6 ? "…" : ""}.`);
    }
    if (!valMap.size) {
      return { error: `No value matched a region in ${rsetRaw}.` };
    }

    const allVals = [...valMap.values()];
    const lo = Math.min(...allVals);
    const hi = Math.max(...allVals);
    const fills = Array.from({ length: steps }, (_, j) =>
      kind === "diverging" ? divergingColor(j, steps) : sequentialColor(j, steps, scheme),
    );
    const klass = (v: number) =>
      hi === lo ? 0 : Math.min(steps - 1, Math.floor(((v - lo) / (hi - lo)) * steps));

    const paths = regions.map((region) => {
      const v = valMap.get(region.id);
      return {
        id: region.id,
        name: region.name,
        d: projector.pathFor(region),
        fill: v !== undefined ? fills[klass(v)] : `url(#${uid}-nodata)`,
        hasValue: v !== undefined,
        detail: v !== undefined ? `${compact(v)}${unitSuffix}` : "No data",
      };
    });

    const legend = Array.from({ length: steps }, (_, j) => {
      const b0 = lo + ((hi - lo) * j) / steps;
      const b1 = j === steps - 1 ? hi : lo + ((hi - lo) * (j + 1)) / steps;
      return {
        label: `${compact(b0)}–${compact(b1)}${unitSuffix}`,
        fill: fills[j],
      };
    });

    return {
      error: "",
      width: projector.width,
      height: projector.height,
      paths,
      legend,
      nodataCount: regions.length - valMap.size,
      valuedCount: valMap.size,
      totalCount: regions.length,
      nodataNames: regions.filter((r) => !valMap.has(r.id)).map((r) => r.name),
      notes,
      framed: Boolean(frame),
    };
  }, [props, uid, unitSuffix]);

  if (model.error || !model.paths) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>{model.error || "Unable to render choropleth map"}</EmptyNote>
      </AtomCard>
    );
  }

  return (
    <AtomCard
      title={title || undefined}
      subtitle={
        hovered
          ? `${hovered.name} (${hovered.code}): ${hovered.detail}`
          : `${model.valuedCount} of ${model.totalCount} regions with data`
      }
      bodyClassName="flex flex-col gap-3"
    >
      <div
        className={`w-full overflow-hidden rounded-xl border border-[var(--aurora-line)] ${
          model.framed ? "bg-[var(--aurora-inset)]" : "bg-[var(--aurora-glass2)]"
        }`}
      >
        <svg
          viewBox={`0 0 ${model.width} ${model.height}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`${title || "Choropleth map"}: ${model.valuedCount} of ${model.totalCount} regions have data`}
        >
          <defs>
            <pattern
              id={`${uid}-nodata`}
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="6" height="6" fill="var(--aurora-panel)" />
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="6"
                stroke="var(--aurora-line2)"
                strokeWidth="1.5"
              />
            </pattern>
          </defs>
          {model.paths.map((region) => {
            const isHovered = hovered?.code === region.id;
            return (
              <path
                key={region.id}
                d={region.d}
                fill={region.fill}
                fillRule="evenodd"
                stroke={isHovered ? "var(--aurora-text)" : "var(--aurora-line2)"}
                strokeWidth={isHovered ? 1.4 : 0.45}
                className="cursor-pointer transition-[stroke,stroke-width] duration-150"
                onMouseEnter={() =>
                  setHovered({ name: region.name, code: region.id, detail: region.detail })
                }
                onMouseLeave={() => setHovered(null)}
              >
                <title>{`${region.name}: ${region.detail}`}</title>
              </path>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-col gap-1.5">
        {legendTitle ? (
          <div className="text-[12px] font-semibold text-[var(--aurora-text)]">{legendTitle}</div>
        ) : null}
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11.5px] text-[var(--aurora-text2)]">
          {model.legend.map((item, idx) => (
            <li key={idx} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-3 shrink-0 rounded-xs border border-[var(--aurora-line)]"
                style={{ background: item.fill }}
              />
              <span>{item.label}</span>
            </li>
          ))}
          {model.nodataCount > 0 ? (
            <li className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-3 shrink-0 rounded-xs border border-[var(--aurora-line)]"
                style={{
                  background:
                    "repeating-linear-gradient(45deg, var(--aurora-line2) 0 1.5px, var(--aurora-panel) 1.5px 5px)",
                }}
              />
              <span>No data</span>
            </li>
          ) : null}
        </ul>
      </div>

      {model.nodataCount > 0 && model.nodataNames.length > 0 ? (
        <details className="text-[12px] text-[var(--aurora-text3)]">
          <summary className="cursor-pointer select-none hover:text-[var(--aurora-text2)]">
            {model.nodataCount} {model.nodataCount === 1 ? "region has" : "regions have"} no value (hatched)
          </summary>
          <p className="mt-1 leading-relaxed">{model.nodataNames.join(", ")}</p>
        </details>
      ) : null}

      {model.notes.length > 0 ? (
        <p className="text-[11px] text-[var(--aurora-text3)]">{model.notes.join(" ")}</p>
      ) : null}
    </AtomCard>
  );
}
