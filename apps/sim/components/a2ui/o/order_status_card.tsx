"use client";

import { Check, Package } from "lucide-react";
import { AtomCard, itemsOf, num, pick, Pill, text, type AtomProps, type Tone } from "../shared";

const STEPS = ["Placed", "Processing", "Shipped", "Delivered"];

const STATUS_STEP: Record<string, number> = {
  placed: 0,
  "order placed": 0,
  unfulfilled: 0,
  confirmed: 1,
  processing: 1,
  partial: 1,
  shipped: 2,
  "out for delivery": 2,
  delivered: 3,
  fulfilled: 3,
  cancelled: -1,
  refunded: -1,
};

const STATUS_TONE: Record<string, Tone> = {
  fulfilled: "success",
  delivered: "success",
  unfulfilled: "warning",
  placed: "warning",
  "order placed": "warning",
  confirmed: "info",
  partial: "info",
  processing: "info",
  shipped: "info",
  "out for delivery": "info",
  cancelled: "error",
  refunded: "neutral",
};

export default function OrderStatusCard({ props }: AtomProps<"order_status_card">) {
  const orderNumber = text(props.order_number);
  const date = text(props.date);
  const rawStatus = text(props.status);
  const statusKey = rawStatus.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
  const customer = text(props.customer);
  const items = itemsOf(props, "items");
  const total = text(props.total);

  const currentStep = STATUS_STEP[statusKey] ?? 0;
  const isCancelled = statusKey === "cancelled" || statusKey === "refunded";
  const badgeTone: Tone = STATUS_TONE[statusKey] ?? "accent";
  const badgeLabel = rawStatus
    ? rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1)
    : "Placed";
  const subMeta = [customer, date].filter(Boolean).join(" · ");

  return (
    <AtomCard
      title={
        <span className="inline-flex items-center gap-2">
          <Package aria-hidden className="size-4 text-[var(--aurora-accent)]" />
          <span>{orderNumber ? `Order ${orderNumber}` : "Order summary"}</span>
        </span>
      }
      subtitle={subMeta || undefined}
      actions={
        <Pill tone={badgeTone} dot>
          {badgeLabel}
        </Pill>
      }
      bodyClassName="flex flex-col gap-4"
    >
      <div className="flex items-start justify-between gap-1 pt-1" role="list" aria-label="Order progress">
        {STEPS.map((stepName, index) => {
          const done = !isCancelled && index <= currentStep;
          const active = !isCancelled && index === currentStep;
          return (
            <div key={stepName} role="listitem" className="flex flex-1 items-center">
              <div className="flex flex-1 flex-col items-center">
                <div
                  className={
                    "flex size-7 items-center justify-center rounded-full text-[11px] font-bold transition-colors " +
                    (isCancelled
                      ? "bg-[var(--aurora-bad-bg)] text-[var(--aurora-bad-text)]"
                      : done
                        ? "bg-[image:var(--aurora-grad-primary)] text-white"
                        : "bg-[var(--aurora-track)] text-[var(--aurora-text3)]")
                  }
                >
                  {done && !active ? <Check aria-hidden className="size-3.5" /> : index + 1}
                </div>
                <span
                  className={`mt-1.5 text-center text-[11px] ${
                    active
                      ? "font-semibold text-[var(--aurora-accent)]"
                      : "text-[var(--aurora-text3)]"
                  }`}
                >
                  {stepName}
                </span>
              </div>
              {index < STEPS.length - 1 ? (
                <div
                  className="mb-5 h-0.5 flex-1 rounded-full"
                  style={{
                    background:
                      !isCancelled && index < currentStep
                        ? "var(--aurora-accent)"
                        : "var(--aurora-line2)",
                  }}
                />
              ) : null}
            </div>
          );
        })}
      </div>

      {items.length > 0 ? (
        <div className="overflow-x-auto border-t border-[var(--aurora-line)] pt-2">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-[0.06em] text-[var(--aurora-text3)]">
                <th className="py-1.5 font-semibold">Item</th>
                <th className="py-1.5 text-center font-semibold">Qty</th>
                <th className="py-1.5 text-right font-semibold">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--aurora-line)]">
              {items.slice(0, 50).map((item, idx) => {
                const itemName = pick(item, "title", "name", "label") || `Item ${idx + 1}`;
                const qty = Math.max(0, Math.round(num(item.qty, 1)));
                const price = text(item.price);
                return (
                  <tr key={idx}>
                    <td className="py-2 pr-2 font-medium text-[var(--aurora-text)]">{itemName}</td>
                    <td className="py-2 px-2 text-center font-mono text-[var(--aurora-text2)]">
                      ×{qty}
                    </td>
                    <td className="py-2 pl-2 text-right font-mono text-[var(--aurora-text)]">
                      {price}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {total ? (
        <div className="flex items-center justify-between border-t border-[var(--aurora-line2)] pt-3 text-[14px] font-bold text-[var(--aurora-text)]">
          <span>Total</span>
          <span className="font-mono text-[15px]">{total}</span>
        </div>
      ) : null}
    </AtomCard>
  );
}
