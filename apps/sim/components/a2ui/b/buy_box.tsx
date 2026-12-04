"use client";

import { Heart, Minus, Plus, Truck } from "lucide-react";
import { AURORA_UI } from "@/app/app-builder/aurora-ui";
import { clamp, num, optNum, text, useAtomValue, type AtomProps } from "../shared";

const stepButton =
  "inline-flex size-9 cursor-pointer items-center justify-center text-[var(--aurora-text)] hover:bg-[var(--aurora-glass3)] disabled:cursor-not-allowed disabled:opacity-40";

export default function BuyBox({ props, emit, bindings }: AtomProps<"buy_box">) {
  const title = text(props.title, "Product");
  const price = text(props.price);
  const compare = text(props.compare_at_price);
  const delivery = text(props.delivery);
  const stock = text(props.stock_label);
  const max = Math.max(1, Math.round(num(props.max, 10)));
  const [quantity, setQuantity] = useAtomValue<number>(optNum(props.quantity), bindings?.quantity, 1);
  const current = clamp(Math.round(num(quantity, 1)), 1, max);
  const primary = text(props.primary_label, "Buy now");
  const secondary = text(props.secondary_label);

  const setCount = (next: number) => {
    setQuantity(clamp(next, 1, max));
    emit("change");
  };

  return (
    <section className="aurora-g flex min-w-0 flex-col gap-3">
      <h3 className="text-[15px] font-semibold leading-snug text-[var(--aurora-text)]">{title}</h3>
      <div className="flex flex-wrap items-baseline gap-2">
        {price ? <span className="text-[24px] font-bold tracking-[-0.02em] text-[var(--aurora-text)]">{price}</span> : null}
        {compare && compare !== price ? <span className="text-[13px] text-[var(--aurora-text3)] line-through">{compare}</span> : null}
      </div>
      {delivery ? (
        <div className="flex items-start gap-2 text-[13px] text-[var(--aurora-text2)]">
          <Truck aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{delivery}</span>
        </div>
      ) : null}
      {stock ? <div className="text-[12px] font-semibold text-[var(--aurora-done)]">{stock}</div> : null}

      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] text-[var(--aurora-text2)]">Quantity</span>
        <div className="inline-flex h-9 items-stretch overflow-hidden rounded-lg border border-[var(--aurora-line)]">
          <button type="button" aria-label="Decrease quantity" className={stepButton} disabled={current <= 1} onClick={() => setCount(current - 1)}>
            <Minus aria-hidden className="size-3.5" />
          </button>
          <span className="flex w-10 items-center justify-center text-[13px] font-semibold tabular-nums text-[var(--aurora-text)]">{current}</span>
          <button type="button" aria-label="Increase quantity" className={stepButton} disabled={current >= max} onClick={() => setCount(current + 1)}>
            <Plus aria-hidden className="size-3.5" />
          </button>
        </div>
      </div>

      <button type="button" onClick={() => emit("press")} className={AURORA_UI.buttonPrimary}>
        {primary}
      </button>
      {secondary ? (
        <button type="button" onClick={() => emit("wish")} className={AURORA_UI.buttonSecondary}>
          <Heart aria-hidden className="size-4" />
          {secondary}
        </button>
      ) : null}
    </section>
  );
}
