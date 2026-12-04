"use client";

import { Heart, Package, Star } from "lucide-react";
import { useState } from "react";
import { AURORA_UI } from "@/app/app-builder/aurora-ui";
import { cn } from "@sim/emcn";
import { bool, MediaImage, num, safeMediaUrl, text, type AtomProps } from "../shared";

function money(value: unknown): string {
  const raw = text(value).trim();
  if (!raw) return "";
  if (/[^\d.,]/.test(raw)) return raw;
  const amount = num(raw, Number.NaN);
  return Number.isFinite(amount) ? `₹${Math.round(amount)}` : raw;
}

function discountLabel(value: unknown): string {
  const raw = text(value).trim();
  if (!raw) return "";
  return /%|off/i.test(raw) ? raw : `${raw}% off`;
}

export default function ProductCard({ props, emit }: AtomProps<"product_card">) {
  const title = text(props.title, "Product");
  const brand = text(props.brand);
  const price = money(props.price);
  const compare = money(props.compare_at_price);
  const discount = discountLabel(props.discount);
  const rating = num(props.rating, 0);
  const reviews = Math.max(0, Math.round(num(props.review_count, 0)));
  const inStock = bool(props.in_stock, true) && num(props.stock, 1) > 0;
  const imageUrl = safeMediaUrl(props.image_url);
  const [wished, setWished] = useState(bool(props.wished, false));
  const filled = Math.round(Math.min(5, Math.max(0, rating)));

  return (
    <article className="aurora-g flex h-full w-full min-w-0 flex-col overflow-hidden !p-0">
      <button
        type="button"
        onClick={() => emit("select")}
        className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[color-mix(in_srgb,var(--aurora-c1)_10%,var(--aurora-glass))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--aurora-c1)]"
      >
        {imageUrl ? (
          <MediaImage src={imageUrl} alt={title} className="absolute inset-0 h-full" />
        ) : (
          <span className="flex h-full items-center justify-center text-[var(--aurora-text3)]">
            <Package aria-hidden className="size-8 opacity-60" />
          </span>
        )}
        {discount ? (
          <span className="absolute top-2 left-2 rounded-full bg-[var(--aurora-c4)] px-2 py-0.5 text-[11px] font-semibold text-white">
            {discount}
          </span>
        ) : null}
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-3.5">
        {brand ? <div className="truncate text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--aurora-text3)]">{brand}</div> : null}
        <button
          type="button"
          onClick={() => emit("select")}
          className="cursor-pointer text-left text-[15px] font-semibold leading-snug text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
        >
          {title}
        </button>
        <div className="flex items-center gap-1 text-[12px] text-[var(--aurora-text2)]">
          <span className="inline-flex" aria-label={`Rated ${rating} out of 5`}>
            {Array.from({ length: 5 }, (_, index) => (
              <Star
                key={index}
                aria-hidden
                className="size-3.5"
                style={{ color: index < filled ? "var(--aurora-c8)" : "var(--aurora-line2)", fill: index < filled ? "var(--aurora-c8)" : "none" }}
              />
            ))}
          </span>
          {reviews > 0 ? <span>({reviews})</span> : null}
        </div>
        <div className="flex flex-wrap items-baseline gap-2">
          {price ? <span className="text-[18px] font-bold tracking-[-0.02em] text-[var(--aurora-text)]">{price}</span> : null}
          {compare && compare !== price ? <span className="text-[13px] text-[var(--aurora-text3)] line-through">{compare}</span> : null}
        </div>
        <div className="mt-auto flex items-center gap-2 pt-2">
          <button
            type="button"
            disabled={!inStock}
            onClick={() => emit("press")}
            className={cn(AURORA_UI.buttonPrimary, "h-10 flex-1")}
          >
            {inStock ? "Add to Cart" : "Out of stock"}
          </button>
          <button
            type="button"
            aria-pressed={wished}
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
            onClick={() => {
              setWished((current) => !current);
              emit("wish");
            }}
            className={`inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] hover:bg-[var(--aurora-glass3)] ${wished ? "text-[var(--aurora-c4)]" : "text-[var(--aurora-text3)]"}`}
          >
            <Heart aria-hidden className="size-4" fill={wished ? "currentColor" : "none"} />
          </button>
        </div>
      </div>
    </article>
  );
}
