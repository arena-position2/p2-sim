"use client";

import { Check, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AtomCard, bool, EmptyNote, hash, pick, Pill, records, type AtomProps } from "../shared";

type PairItem = {
  id: number;
  term: string;
  definition: string;
};

function seededShuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = seed || 1;
  for (let i = out.length - 1; i > 0; i -= 1) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

export default function MatchExercise({ props, emit }: AtomProps<"match_exercise">) {
  const rawPairs = records(props.pairs);
  const shuffle = bool(props.shuffle, true);

  const pairs: PairItem[] = useMemo(
    () =>
      rawPairs
        .map((p, idx) => ({
          id: idx,
          term: pick(p, "term", "left", "key", "prompt", "label"),
          definition: pick(p, "definition", "right", "value", "answer", "match"),
        }))
        .filter((p) => p.term || p.definition),
    [rawPairs],
  );

  const rightColumn = useMemo(() => {
    if (!shuffle || pairs.length <= 1) return pairs;
    const seed = hash(pairs.map((p) => `${p.term}:${p.definition}`).join("|"));
    const shuffled = seededShuffle(pairs, seed);
    const allSame = shuffled.every((item, idx) => item.id === pairs[idx]?.id);
    return allSame ? [...shuffled.slice(1), shuffled[0]] : shuffled;
  }, [pairs, shuffle]);

  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [matchedIds, setMatchedIds] = useState<number[]>([]);
  const [mismatch, setMismatch] = useState<{ left: number; right: number } | null>(null);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (!mismatch) return;
    const timer = window.setTimeout(() => setMismatch(null), 600);
    return () => window.clearTimeout(timer);
  }, [mismatch]);

  if (!pairs.length) {
    return <EmptyNote>No matching pairs provided.</EmptyNote>;
  }

  const matchedSet = new Set(matchedIds);
  const allMatched = matchedIds.length === pairs.length;
  const accuracy = attempts > 0 ? Math.round((matchedIds.length / attempts) * 100) : 100;

  const evaluate = (leftId: number | null, rightId: number | null) => {
    if (leftId === null || rightId === null) return;
    setAttempts((n) => n + 1);
    if (leftId === rightId) {
      setMatchedIds((prev) => (prev.includes(leftId) ? prev : [...prev, leftId]));
      setSelectedLeft(null);
      setSelectedRight(null);
      setMismatch(null);
      emit("select");
    } else {
      setMismatch({ left: leftId, right: rightId });
      setSelectedLeft(null);
      setSelectedRight(null);
      emit("select");
    }
  };

  const handleLeft = (id: number) => {
    if (matchedSet.has(id)) return;
    if (selectedLeft === id) {
      setSelectedLeft(null);
      return;
    }
    setSelectedLeft(id);
    if (selectedRight !== null) evaluate(id, selectedRight);
  };

  const handleRight = (id: number) => {
    if (matchedSet.has(id)) return;
    if (selectedRight === id) {
      setSelectedRight(null);
      return;
    }
    setSelectedRight(id);
    if (selectedLeft !== null) evaluate(selectedLeft, id);
  };

  const handleReset = () => {
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedIds([]);
    setMismatch(null);
    setAttempts(0);
    emit("change");
  };

  return (
    <AtomCard
      eyebrow="Matching Exercise"
      subtitle="Select a term on the left, then its matching definition on the right."
      actions={
        <div className="flex items-center gap-2">
          <Pill tone={allMatched ? "success" : "accent"}>
            {matchedIds.length} / {pairs.length} matched
          </Pill>
          {attempts > 0 ? (
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset exercise"
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 text-[11px] font-semibold text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
            >
              <RotateCcw className="size-3" />
              Reset
            </button>
          ) : null}
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--aurora-text3)]">Terms</div>
          {pairs.map((pair) => {
            const isMatched = matchedSet.has(pair.id);
            const isSelected = selectedLeft === pair.id;
            const isMismatch = mismatch?.left === pair.id;
            return (
              <button
                key={pair.id}
                type="button"
                disabled={isMatched}
                aria-pressed={isSelected}
                onClick={() => handleLeft(pair.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-[13px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                  isMatched
                    ? "border-[var(--aurora-done)]/40 bg-[var(--aurora-done-bg)] text-[var(--aurora-done)]"
                    : isMismatch
                      ? "border-[var(--aurora-bad-text)] bg-[var(--aurora-bad-bg)] text-[var(--aurora-bad-text)]"
                      : isSelected
                        ? "border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-text)] ring-1 ring-[var(--aurora-accent)]"
                        : "cursor-pointer border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] hover:border-[var(--aurora-accent)]/60"
                }`}
              >
                <span className="min-w-0 break-words">{pair.term}</span>
                {isMatched ? <Check aria-hidden className="size-4 shrink-0" /> : null}
              </button>
            );
          })}
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--aurora-text3)]">Definitions</div>
          {rightColumn.map((pair) => {
            const isMatched = matchedSet.has(pair.id);
            const isSelected = selectedRight === pair.id;
            const isMismatch = mismatch?.right === pair.id;
            return (
              <button
                key={pair.id}
                type="button"
                disabled={isMatched}
                aria-pressed={isSelected}
                onClick={() => handleRight(pair.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-[13px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] ${
                  isMatched
                    ? "border-[var(--aurora-done)]/40 bg-[var(--aurora-done-bg)] text-[var(--aurora-done)]"
                    : isMismatch
                      ? "border-[var(--aurora-bad-text)] bg-[var(--aurora-bad-bg)] text-[var(--aurora-bad-text)]"
                      : isSelected
                        ? "border-[var(--aurora-accent)] bg-[var(--aurora-selected)] text-[var(--aurora-text)] ring-1 ring-[var(--aurora-accent)]"
                        : "cursor-pointer border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text2)] hover:border-[var(--aurora-accent)]/60 hover:text-[var(--aurora-text)]"
                }`}
              >
                <span className="min-w-0 break-words">{pair.definition}</span>
                {isMatched ? <Check aria-hidden className="size-4 shrink-0" /> : null}
              </button>
            );
          })}
        </div>
      </div>

      {allMatched ? (
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[var(--aurora-done)]/30 bg-[var(--aurora-done-bg)] px-3.5 py-2.5 text-[13px] font-medium text-[var(--aurora-done)]">
          <span>All {pairs.length} pairs matched!</span>
          <span className="font-mono text-[12px]">{accuracy}% accuracy</span>
        </div>
      ) : null}
    </AtomCard>
  );
}
