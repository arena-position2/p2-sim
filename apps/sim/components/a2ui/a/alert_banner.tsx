"use client";

import { AlertTriangle, CheckCircle2, Info, OctagonAlert } from "lucide-react";
import { cn } from "@sim/emcn";
import { AtomIcon } from "../shared/icon";
import {
  ActionLink,
  pick,
  rec,
  Rich,
  text,
  TONE,
  type AtomProps,
  type Tone,
} from "../shared";

function resolveBannerTone(variant: string): Tone {
  const v = variant.trim().toLowerCase();
  if (v === "critical" || v === "error" || v === "danger") return "error";
  if (v === "warning" || v === "warn" || v === "caution") return "warning";
  if (v === "success" || v === "ok" || v === "done") return "success";
  return "info";
}

function BannerIcon({ tone }: { tone: Tone }) {
  if (tone === "error") return <OctagonAlert className="size-4.5 shrink-0" aria-hidden />;
  if (tone === "warning") return <AlertTriangle className="size-4.5 shrink-0" aria-hidden />;
  if (tone === "success") return <CheckCircle2 className="size-4.5 shrink-0" aria-hidden />;
  return <Info className="size-4.5 shrink-0" aria-hidden />;
}

export default function AlertBanner({ props, emit }: AtomProps<"alert_banner">) {
  const raw = rec(props);
  const message = pick(raw, "text", "message", "content", "body");
  const variant = text(props.variant, "info");
  const icon = text(props.icon);
  const actionLabel = text(props.action_label);
  const actionUrl = props.action_url;

  if (!message && !actionLabel) return null;

  const tone = resolveBannerTone(variant);
  const t = TONE[tone];

  return (
    <div
      role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-3 rounded-2xl border border-l-4 px-4 py-3.5",
        t.bg,
        t.border,
      )}
      style={{ borderLeftColor: t.solid }}
    >
      <span className={cn("mt-0.5 shrink-0 self-start", t.text)}>
        {icon ? <AtomIcon name={icon} size={18} /> : <BannerIcon tone={tone} />}
      </span>
      <div className="min-w-0 flex-1 text-[14px] font-medium text-[var(--aurora-text)]">
        <Rich value={message} className="text-[14px] leading-6" />
      </div>
      {actionLabel ? (
        <div className="shrink-0">
          <ActionLink
            label={actionLabel}
            href={actionUrl}
            variant="secondary"
            onClick={() => emit("press")}
          />
        </div>
      ) : null}
    </div>
  );
}
