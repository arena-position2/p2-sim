"use client";

import { AtomCard, EmptyNote, isRec, list, MediaImage, pick, rec, text, type AtomProps } from "../shared";

interface ComparisonRow {
  label: string;
  a: string;
  b: string;
}

export default function VersusBlock({ props }: AtomProps<"versus_block">) {
  const raw = rec(props);
  const leftObj = rec(raw.left);
  const rightObj = rec(raw.right);

  const nameA = text(props.entity_a_name).trim() || pick(leftObj, "title", "name", "label");
  const descA = text(props.entity_a_description).trim() || pick(leftObj, "description", "body");
  const imgA = props.entity_a_image_url ?? leftObj.image_url;
  const itemsA = list(leftObj.items).map((x) => text(x)).filter(Boolean);

  const nameB = text(props.entity_b_name).trim() || pick(rightObj, "title", "name", "label");
  const descB = text(props.entity_b_description).trim() || pick(rightObj, "description", "body");
  const imgB = props.entity_b_image_url ?? rightObj.image_url;
  const itemsB = list(rightObj.items).map((x) => text(x)).filter(Boolean);

  const metricLabel = pick(raw, "metric_label", "title");

  const rawPoints = Array.isArray(props.comparison_points) ? props.comparison_points : [];
  const structuredPoints: ComparisonRow[] = [];
  const plainPoints: string[] = [];

  for (const pt of rawPoints) {
    if (isRec(pt) && (pt.a !== undefined || pt.b !== undefined)) {
      const lbl = pick(pt, "label", "metric", "name", "title");
      const valA = text(pt.a);
      const valB = text(pt.b);
      if (lbl || valA || valB) {
        structuredPoints.push({ label: lbl, a: valA, b: valB });
      }
    } else {
      const s = text(pt).trim();
      if (s) plainPoints.push(s);
    }
  }

  if (!nameA && !nameB && !descA && !descB && !structuredPoints.length && !plainPoints.length) {
    return <EmptyNote>No comparison data provided.</EmptyNote>;
  }

  return (
    <AtomCard eyebrow={metricLabel || undefined} bodyClassName="flex flex-col gap-4">
      <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <div className="flex min-w-0 flex-col gap-2.5 rounded-xl border border-[var(--aurora-c2)]/25 bg-[var(--aurora-c2)]/8 p-4">
          <MediaImage src={imgA} alt={nameA || "Option A"} fit="contain" className="mx-auto max-h-24 rounded-lg" />
          <div className="text-[16px] font-bold text-[var(--aurora-text)]">{nameA || "Option A"}</div>
          {descA ? <p className="text-[13px] leading-relaxed text-[var(--aurora-text2)]">{descA}</p> : null}
          {itemsA.length > 0 ? (
            <ul className="mt-1 flex flex-col gap-1.5 border-t border-[var(--aurora-line)] pt-2.5 text-[13px] text-[var(--aurora-text2)]">
              {itemsA.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--aurora-c2)]" />
                  <span className="min-w-0 break-words">{item}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="flex items-center justify-center">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--aurora-line2)] bg-[var(--aurora-panel)] text-[11px] font-extrabold tracking-widest text-[var(--aurora-text3)]">
            VS
          </span>
        </div>

        <div className="flex min-w-0 flex-col gap-2.5 rounded-xl border border-[var(--aurora-c4)]/25 bg-[var(--aurora-c4)]/8 p-4">
          <MediaImage src={imgB} alt={nameB || "Option B"} fit="contain" className="mx-auto max-h-24 rounded-lg" />
          <div className="text-[16px] font-bold text-[var(--aurora-text)]">{nameB || "Option B"}</div>
          {descB ? <p className="text-[13px] leading-relaxed text-[var(--aurora-text2)]">{descB}</p> : null}
          {itemsB.length > 0 ? (
            <ul className="mt-1 flex flex-col gap-1.5 border-t border-[var(--aurora-line)] pt-2.5 text-[13px] text-[var(--aurora-text2)]">
              {itemsB.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--aurora-c4)]" />
                  <span className="min-w-0 break-words">{item}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      {structuredPoints.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-[var(--aurora-line)]">
          <div className="grid grid-cols-3 gap-2 border-b border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--aurora-text3)]">
            <span>Metric</span>
            <span>{nameA || "Option A"}</span>
            <span>{nameB || "Option B"}</span>
          </div>
          <div className="divide-y divide-[var(--aurora-line)]">
            {structuredPoints.map((row, idx) => (
              <div key={idx} className="grid grid-cols-3 gap-2 px-3.5 py-2.5 text-[13px]">
                <span className="font-medium text-[var(--aurora-text3)]">{row.label}</span>
                <span className="min-w-0 break-words font-medium text-[var(--aurora-text)]">{row.a}</span>
                <span className="min-w-0 break-words font-medium text-[var(--aurora-text)]">{row.b}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {plainPoints.length > 0 ? (
        <div className="rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-4 py-3">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--aurora-text3)]">
            Compared on
          </div>
          <ul className="flex flex-wrap gap-2 text-[13px] text-[var(--aurora-text2)]">
            {plainPoints.map((pt, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-panel)] px-2.5 py-1"
              >
                {pt}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </AtomCard>
  );
}
