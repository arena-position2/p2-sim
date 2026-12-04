"use client";

import { useState, type KeyboardEvent } from "react";
import { Star } from "lucide-react";
import { clamp, num, optNum, rec, text, useAtomValue, type AtomProps } from "../shared";

export default function StarRatingInput({ props, emit, bindings }: AtomProps<"star_rating_input">) {
  const raw = rec(props);
  const maxStars = Math.round(clamp(num(props.max_stars, 5), 1, 10));
  const initialRating = Math.round(clamp(num(props.initial_rating, 0), 0, maxStars));
  const name = text(props.name, "rating");
  const label = text(props.label);

  const boundVal = optNum(raw.value);
  const [value, setValue] = useAtomValue<number>(
    boundVal !== undefined ? Math.round(clamp(boundVal, 0, maxStars)) : undefined,
    bindings?.value ?? bindings?.initial_rating,
    initialRating,
  );
  const [hovered, setHovered] = useState<number | null>(null);

  const displayed = hovered ?? value;

  const commit = (next: number) => {
    const clamped = Math.round(clamp(next, 0, maxStars));
    setValue(clamped);
    emit("change");
  };

  const handleKeyDown = (star: number, event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      commit(Math.min(maxStars, (value || star) + 1));
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      commit(Math.max(1, (value || star) - 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      commit(1);
    } else if (event.key === "End") {
      event.preventDefault();
      commit(maxStars);
    } else if (event.key === "Backspace" || event.key === "Delete" || event.key === "0") {
      event.preventDefault();
      commit(0);
    }
  };

  return (
    <div className="flex flex-col gap-1.5 py-1">
      {label ? (
        <span className="text-[13px] font-semibold text-[var(--aurora-text)]">{label}</span>
      ) : null}
      <div
        role="radiogroup"
        aria-label={label || name}
        onMouseLeave={() => setHovered(null)}
        className="inline-flex items-center gap-1"
      >
        {Array.from({ length: maxStars }, (_, index) => {
          const star = index + 1;
          const active = star <= displayed;
          const checked = star === value;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
              tabIndex={checked || (value === 0 && star === 1) ? 0 : -1}
              onMouseEnter={() => setHovered(star)}
              onFocus={() => setHovered(null)}
              onClick={() => commit(star)}
              onKeyDown={(event) => handleKeyDown(star, event)}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
            >
              <Star
                aria-hidden="true"
                className={`size-6 transition-colors ${
                  active
                    ? "fill-[#facc15] text-[#facc15]"
                    : "fill-transparent text-[var(--aurora-line2)]"
                }`}
              />
            </button>
          );
        })}
        <span className="ml-2 font-mono text-[12px] text-[var(--aurora-text3)] tabular-nums">
          {value > 0 ? `${value}/${maxStars}` : "Not rated"}
        </span>
      </div>
    </div>
  );
}
