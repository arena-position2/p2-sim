"use client";

import {
  AtomCard,
  bool,
  clamp,
  color,
  EmptyNote,
  itemsOf,
  num,
  percent,
  pick,
  text,
  useInView,
  type AtomProps,
} from "../shared";

export default function SkillBars({ props }: AtomProps<"skill_bars">) {
  const title = text(props.title);
  const defaultAccent = color(props.accent);
  const barStyle = text(props.style, "rounded").toLowerCase();
  const radiusClass = barStyle === "square" ? "rounded" : "rounded-full";
  const height = clamp(Math.round(num(props.height, 10)), 4, 24);
  const showPercent = bool(props.show_percent, true);
  const skills = itemsOf(props, "skills", "items");
  const [ref, visible] = useInView<HTMLDivElement>(true);

  if (!skills.length) {
    return (
      <AtomCard title={title || "Skills"}>
        <EmptyNote>No skills provided.</EmptyNote>
      </AtomCard>
    );
  }

  return (
    <AtomCard title={title || undefined}>
      <div ref={ref} data-a2ui-motion className="flex flex-col gap-3.5">
        {skills.map((skill, idx) => {
          const label = pick(skill, "label", "name", "title") || `Skill ${idx + 1}`;
          const pct = Math.round(percent(skill.value ?? skill.percent));
          const fill = color(skill.color ?? skill.accent, defaultAccent);
          const sublabel = text(skill.sublabel ?? skill.detail ?? skill.description);

          return (
            <div key={idx} className="min-w-0">
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <span className="truncate text-[13px] font-semibold text-[var(--aurora-text)]">
                  {label}
                </span>
                {showPercent ? (
                  <span className="shrink-0 font-mono text-[12px] font-medium text-[var(--aurora-text2)]">
                    {pct}%
                  </span>
                ) : null}
              </div>

              <div
                role="progressbar"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={pct}
                className={`w-full overflow-hidden bg-[var(--aurora-track)] ${radiusClass}`}
                style={{ height }}
              >
                <div
                  className={`h-full transition-[width] duration-700 ease-out ${radiusClass}`}
                  style={{
                    width: visible ? `${pct}%` : "0%",
                    background: fill,
                    transitionDelay: `${Math.min(idx * 60, 360)}ms`,
                  }}
                />
              </div>

              {sublabel ? (
                <p className="mt-1 text-[11px] text-[var(--aurora-text3)]">{sublabel}</p>
              ) : null}
            </div>
          );
        })}
      </div>
    </AtomCard>
  );
}
