"use client";

import { useEffect, useState } from "react";
import { AtomCard, clamp, Meter, num, text, type AtomProps } from "../shared";

function readCourseProgress(courseId: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const direct = window.localStorage.getItem(`a2ui_prog_${courseId}`);
    if (direct !== null) return clamp(Math.round(num(direct, 0)), 0, 100);
    const raw = window.localStorage.getItem(`a2ui:${courseId}`);
    if (!raw) return 0;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return 0;
    const entries = Object.entries(parsed as Record<string, unknown>);
    const doneCount = entries.filter(([k, v]) => k.startsWith("done:") && Boolean(v)).length;
    if (doneCount > 0) return clamp(Math.round((doneCount / Math.max(doneCount, entries.length)) * 100), 0, 100);
    return 0;
  } catch {
    return 0;
  }
}

export default function ProgressStore({ props }: AtomProps<"progress_store">) {
  const courseId = text(props.course_id, "default");
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const sync = () => setPct(readCourseProgress(courseId));
    sync();
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === `a2ui:${courseId}` || event.key === `a2ui_prog_${courseId}`) {
        sync();
      }
    };
    window.addEventListener("storage", onStorage);
    document.addEventListener("a2ui:store", sync);
    return () => {
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("a2ui:store", sync);
    };
  }, [courseId]);

  return (
    <AtomCard bodyClassName="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 text-[13px]">
        <span className="truncate font-semibold text-[var(--aurora-text)]">Course Progress</span>
        <span className="shrink-0 font-mono text-[12px] font-semibold text-[var(--aurora-accent)]">{pct}%</span>
      </div>
      <Meter value={pct} label={`Progress for ${courseId}`} />
      <div className="text-[11px] font-mono text-[var(--aurora-text3)]">Store: {courseId}</div>
    </AtomCard>
  );
}
