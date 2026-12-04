"use client";

import { ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import { useState } from "react";
import { AtomCard, color, EmptyNote, itemsOf, Meter, pick, Rich, text, type AtomProps } from "../shared";

export default function FlashcardDeck({ props, emit }: AtomProps<"flashcard_deck">) {
  const cards = itemsOf(props, "cards", "items");
  const title = pick(props, "title", "heading");
  const accent = color(props.accent);
  const labelFront = text(props.label_front, "QUESTION");
  const labelBack = text(props.label_back, "ANSWER");

  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (!cards.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No flashcards provided.</EmptyNote>
      </AtomCard>
    );
  }

  const safeIndex = Math.min(index, cards.length - 1);
  const card = cards[safeIndex];
  const front = pick(card, "front", "question", "title", "label", "prompt");
  const back = pick(card, "back", "answer", "body", "text", "description");
  const progress = Math.round(((safeIndex + 1) / cards.length) * 100);

  const flip = () => {
    setFlipped((f) => !f);
    emit("change");
  };

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(cards.length - 1, next));
    if (clamped === safeIndex) return;
    setIndex(clamped);
    setFlipped(false);
    emit("change");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(safeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(safeIndex - 1);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      flip();
    }
  };

  return (
    <AtomCard title={title || undefined} bodyClassName="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Meter value={progress} color={accent} label="Deck progress" className="flex-1" />
        <span className="shrink-0 font-mono text-[12px] font-semibold text-[var(--aurora-text3)]">
          {safeIndex + 1} / {cards.length}
        </span>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label={`Flashcard ${safeIndex + 1} of ${cards.length}. ${flipped ? labelBack : labelFront}. Press Space or Enter to flip.`}
        aria-pressed={flipped}
        onClick={flip}
        onKeyDown={handleKeyDown}
        className="relative h-64 w-full cursor-pointer select-none rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
        style={{ perspective: "1200px" }}
      >
        <div
          className="relative size-full transition-transform duration-500 ease-out"
          style={{
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] p-6 text-center shadow-sm"
            style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
          >
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--aurora-text3)]">
              {labelFront}
            </div>
            <div className="max-h-36 overflow-y-auto text-[16px] font-semibold leading-relaxed text-[var(--aurora-text)]">
              <Rich value={front} className="text-[16px] font-semibold text-[var(--aurora-text)]" />
            </div>
            <div className="absolute bottom-3 text-[11px] text-[var(--aurora-text3)]">
              Click or press Space to flip
            </div>
          </div>

          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl p-6 text-center text-white shadow-sm"
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              background: accent,
            }}
          >
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
              {labelBack}
            </div>
            <div className="max-h-36 overflow-y-auto text-[15px] font-medium leading-relaxed text-white">
              <Rich value={back} className="text-[15px] text-white" />
            </div>
            <div className="absolute bottom-3 text-[11px] text-white/70">
              Click or press Space to flip back
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => goTo(safeIndex - 1)}
          disabled={safeIndex === 0}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
        >
          <ChevronLeft className="size-3.5" />
          Prev
        </button>
        <button
          type="button"
          onClick={flip}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[12.5px] font-semibold text-white transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
          style={{ background: accent }}
        >
          <RotateCw className="size-3.5" />
          Flip
        </button>
        <button
          type="button"
          onClick={() => goTo(safeIndex + 1)}
          disabled={safeIndex >= cards.length - 1}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
        >
          Next
          <ChevronRight className="size-3.5" />
        </button>
      </div>
    </AtomCard>
  );
}
