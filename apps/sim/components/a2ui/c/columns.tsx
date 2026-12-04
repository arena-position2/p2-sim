"use client";

import { cn } from "@sim/emcn";
import { AtomBlocks, hasBlocks } from "../shared/blocks";
import { ChildGrid } from "../shared/layout";
import { clamp, length, num, pick, records, Rich, text, type AtomProps, type Rec } from "../shared";

const COLS_CLASS: Record<number, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
  5: "sm:grid-cols-2 lg:grid-cols-5",
  6: "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6",
};

const ALIGN_CLASS: Record<string, string> = {
  top: "items-start",
  center: "items-center",
  stretch: "items-stretch",
};

export default function Columns({ props, children }: AtomProps<"columns">) {
  const raw = props as Rec;
  const items = records(props.items);
  const explicitCols = props.cols ?? raw.columns;
  const parsedCols = explicitCols !== undefined && explicitCols !== null ? Math.round(num(explicitCols, 1)) : null;
  const itemCols = clamp(parsedCols ?? Math.min(6, Math.max(2, items.length || 2)), 2, 6);
  const gridLayout = raw.layout !== undefined || raw.spans !== undefined || (parsedCols ?? 1) > 1;
  const gap = length(props.gap, gridLayout ? "1rem" : "1.25rem");
  const align = ALIGN_CLASS[text(props.align, "top").toLowerCase()] ?? "items-start";

  if (!items.length && !children) return null;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {items.length ? (
        <div className={cn("grid min-w-0 grid-cols-1", COLS_CLASS[itemCols] ?? "sm:grid-cols-2", align)} style={{ gap }}>
          {items.map((item, index) => {
            const nested = item.blocks ?? item.content;
            const title = pick(item, "title", "label", "name");
            const body = pick(item, "body", "text", "description");
            return (
              <div key={index} className="flex min-w-0 flex-col gap-3">
                {hasBlocks(nested) ? (
                  <AtomBlocks blocks={nested} />
                ) : Array.isArray(nested) && nested.length ? (
                  <AtomBlocks blocks={nested} />
                ) : (
                  <>
                    {title ? <div className="text-[14px] font-semibold text-[var(--aurora-text)]">{title}</div> : null}
                    {body ? <Rich value={body} /> : null}
                  </>
                )}
              </div>
            );
          })}
        </div>
      ) : null}
      {children ? (
        <ChildGrid
          options={{
            cols: parsedCols ?? 1,
            layout: raw.layout,
            spans: raw.spans,
            rowHeight: raw.row_height,
            gap,
            align: props.align,
            justify: raw.justify,
            wrap: raw.wrap,
          }}
        >
          {children}
        </ChildGrid>
      ) : null}
    </div>
  );
}
