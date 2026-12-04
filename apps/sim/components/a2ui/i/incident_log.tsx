"use client";

import { AtomCard, bool, EmptyNote, num, pick, Pill, records, text, TONE, toneOf, type AtomProps, type Tone } from "../shared";

function severityTone(value: unknown): Tone {
  const word = text(value).trim().toLowerCase();
  if (!word || word === "none") return "neutral";
  if (word === "low") return "info";
  if (word === "medium" || word === "moderate") return "warning";
  if (word === "high" || word === "critical" || word === "severe") return "error";
  return toneOf(word, "neutral");
}

export default function IncidentLog({ props }: AtomProps<"incident_log">) {
  const title = text(props.title, "Incident log");
  const stamp = text(props.stamp);
  const week = records(props.week);
  const incidents = records(props.incidents);

  if (!week.length && !incidents.length) {
    return (
      <AtomCard title={title} actions={stamp ? <Pill tone="neutral">{stamp}</Pill> : undefined}>
        <EmptyNote>No incidents recorded.</EmptyNote>
      </AtomCard>
    );
  }

  return (
    <AtomCard title={title} actions={stamp ? <Pill tone="neutral">{stamp}</Pill> : undefined} bodyClassName="flex flex-col gap-4">
      {week.length ? (
        <div className="grid grid-cols-7 gap-1.5" role="list" aria-label="Daily incident counts">
          {week.slice(0, 7).map((day, index) => {
            const count = num(day.count, 0);
            const sev = text(day.severity, "none").toLowerCase();
            const tone = sev === "none" && count === 0 ? "neutral" : severityTone(sev === "none" ? "low" : sev);
            const t = TONE[tone];
            const label = pick(day, "label", "day", "name");
            return (
              <div key={index} role="listitem" className="flex flex-col items-center gap-1 text-center">
                <div
                  className={`flex h-9 w-full items-center justify-center rounded-lg border text-[13px] font-bold tabular-nums ${t.bg} ${t.border} ${count > 0 ? t.text : "text-[var(--aurora-text3)]"}`}
                  title={`${label || `Day ${index + 1}`}: ${count} incident${count === 1 ? "" : "s"}`}
                >
                  {count > 0 ? count : "·"}
                </div>
                <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--aurora-text3)]">{label}</span>
              </div>
            );
          })}
        </div>
      ) : null}

      {incidents.length ? (
        <ul className="divide-y divide-[var(--aurora-line)]">
          {incidents.map((inc, index) => {
            const tone = severityTone(inc.severity ?? "low");
            const t = TONE[tone];
            const ongoing = bool(inc.ongoing, false);
            const service = pick(inc, "service", "title", "name") || "Service";
            const summary = pick(inc, "summary", "description", "text");
            const duration = text(inc.duration);
            const when = pick(inc, "when", "date", "time");

            return (
              <li key={index} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span aria-hidden className={`h-9 w-1 shrink-0 rounded-full ${t.dot}`} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] font-semibold text-[var(--aurora-text)]">{service}</div>
                  {summary ? <p className="mt-0.5 text-[13px] leading-snug text-[var(--aurora-text2)]">{summary}</p> : null}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1 text-right">
                  {duration || ongoing ? (
                    <Pill tone={ongoing ? tone : "neutral"} dot={ongoing}>
                      {duration ? `${duration}${ongoing ? " · ongoing" : ""}` : "Ongoing"}
                    </Pill>
                  ) : null}
                  {when ? (
                    <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--aurora-text3)]">{when}</span>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyNote>No incidents in this period.</EmptyNote>
      )}
    </AtomCard>
  );
}
