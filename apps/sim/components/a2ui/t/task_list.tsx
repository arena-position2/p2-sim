"use client";

import { Calendar, Check } from "lucide-react";
import {
  AtomCard,
  Avatar,
  bool,
  EmptyNote,
  Meter,
  Pill,
  pick,
  rec,
  records,
  text,
  toneOf,
  useAtomValue,
  type AtomProps,
} from "../shared";

function taskKey(task: Record<string, unknown>, index: number): string {
  return pick(task, "id") || `task-${index}`;
}

export default function TaskList({ props, bindings, emit }: AtomProps<"task_list">) {
  const raw = rec(props);
  const title = text(props.title);
  const tasks = records(props.tasks ?? raw.items);

  const initialCompleted = tasks
    .map((task, index) => (bool(task.completed) || bool(task.done) ? taskKey(task, index) : null))
    .filter((id): id is string => id !== null);

  const [completedIds, setCompletedIds] = useAtomValue<string[]>(
    Array.isArray(raw.value) ? (raw.value.filter((v): v is string => typeof v === "string")) : undefined,
    bindings?.value,
    initialCompleted,
  );

  if (!tasks.length) {
    return (
      <AtomCard title={title || "Tasks"}>
        <EmptyNote>No tasks listed.</EmptyNote>
      </AtomCard>
    );
  }

  const completedSet = new Set(completedIds);
  const doneCount = tasks.filter((t, i) => completedSet.has(taskKey(t, i))).length;
  const pct = Math.round((doneCount / tasks.length) * 100);

  const toggleTask = (id: string) => {
    const next = new Set(completedSet);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setCompletedIds(Array.from(next));
    emit("change");
  };

  return (
    <AtomCard
      title={title || undefined}
      actions={
        <Pill tone={doneCount === tasks.length ? "success" : "neutral"}>
          {doneCount}/{tasks.length} done
        </Pill>
      }
      bodyClassName="flex flex-col gap-3"
    >
      <Meter value={pct} label="Task completion progress" />
      <ul className="flex flex-col gap-1.5">
        {tasks.map((task, index) => {
          const id = taskKey(task, index);
          const label = pick(task, "text", "title", "label", "name");
          if (!label) return null;
          const isDone = completedSet.has(id);
          const priority = text(task.priority).trim().toLowerCase();
          const dueDate = pick(task, "due_date", "due", "deadline");
          const assignee = text(task.assignee);

          const priorityTone =
            priority === "high" || priority === "urgent"
              ? "error"
              : priority === "low"
                ? "info"
                : priority
                  ? toneOf(priority, "warning")
                  : null;

          return (
            <li
              key={id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]/60 px-3 py-2.5 transition-colors hover:bg-[var(--aurora-glass2)]"
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={isDone}
                onClick={() => toggleTask(id)}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
              >
                <span
                  aria-hidden
                  className={`inline-flex size-4.5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    isDone
                      ? "border-[var(--aurora-done)] bg-[var(--aurora-done)] text-white"
                      : "border-[var(--aurora-line2)] bg-[var(--aurora-panel)] text-transparent"
                  }`}
                >
                  <Check className="size-3" strokeWidth={3} />
                </span>
                <span
                  className={`min-w-0 flex-1 text-[13.5px] font-medium ${
                    isDone ? "line-through text-[var(--aurora-text3)]" : "text-[var(--aurora-text)]"
                  }`}
                >
                  {label}
                </span>
              </button>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {priorityTone ? (
                  <Pill tone={priorityTone}>{priority.toUpperCase()}</Pill>
                ) : null}
                {dueDate ? (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[var(--aurora-inset)] px-2 py-0.5 font-mono text-[11px] text-[var(--aurora-text3)]">
                    <Calendar aria-hidden className="size-3" />
                    {dueDate}
                  </span>
                ) : null}
                {assignee ? <Avatar name={assignee} size={24} /> : null}
              </div>
            </li>
          );
        })}
      </ul>
    </AtomCard>
  );
}
