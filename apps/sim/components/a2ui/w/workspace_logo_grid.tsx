"use client";

import { AtomCard, bool, clamp, list, num, text, type AtomProps } from "../shared";
import { ALL_WORKSPACE_APPS, formatWorkspaceLabel, WorkspaceLogoBadge } from "./_tz4-workspace";

export default function WorkspaceLogoGrid({ props }: AtomProps<"workspace_logo_grid">) {
  const rawApps = list(props.apps)
    .map((a) => text(a).trim())
    .filter(Boolean)
    .slice(0, 60);
  const apps = rawApps.length ? rawApps : [...ALL_WORKSPACE_APPS];

  const title = text(props.title);
  const size = Math.round(clamp(num(props.size, 48), 16, 128));
  const cols = Math.round(clamp(num(props.cols, 5), 1, 8));
  const greyscale = bool(props.greyscale, false);
  const showLabels = bool(props.show_labels, true);

  const minCellWidth = Math.max(72, size + 32);

  return (
    <AtomCard title={title || undefined}>
      <div
        className="grid gap-2"
        style={{
          gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, max(${minCellWidth}px, calc((100% - ${(cols - 1) * 8}px) / ${cols}))), 1fr))`,
        }}
      >
        {apps.map((app, index) => {
          const label = formatWorkspaceLabel(app);
          return (
            <div
              key={`${app}-${index}`}
              className="group flex flex-col items-center justify-center gap-2 rounded-xl border border-transparent px-2 py-3 transition-colors hover:border-[var(--aurora-line)] hover:bg-[var(--aurora-glass2)]"
            >
              <WorkspaceLogoBadge app={app} size={size} greyscale={greyscale} />
              {showLabels && label ? (
                <span className="max-w-full truncate text-center text-[11px] font-medium text-[var(--aurora-text2)]">
                  {label}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </AtomCard>
  );
}
