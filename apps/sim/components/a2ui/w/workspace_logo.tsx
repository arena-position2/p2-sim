"use client";

import { bool, clamp, num, rec, text, type AtomProps } from "../shared";
import { formatWorkspaceLabel, WorkspaceLogoBadge } from "./_tz4-workspace";

export default function WorkspaceLogo({ props }: AtomProps<"workspace_logo">) {
  const raw = rec(props);
  const appName = text(props.app ?? raw.name, "drive").trim();
  const size = Math.round(clamp(num(props.size, 48), 16, 160));
  const hasExplicitLabel = props.label !== undefined && props.label !== null;
  const label = hasExplicitLabel ? text(props.label) : formatWorkspaceLabel(appName);
  const inline = bool(props.inline, true);

  return (
    <span
      className={`inline-flex flex-col items-center gap-1.5 ${inline ? "" : "my-3"}`}
    >
      <WorkspaceLogoBadge app={appName} size={size} />
      {label ? (
        <span className="text-center text-[11px] font-medium text-[var(--aurora-text3)]">
          {label}
        </span>
      ) : null}
    </span>
  );
}
