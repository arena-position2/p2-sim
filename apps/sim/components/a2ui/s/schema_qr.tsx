"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { AtomCard, bool, clamp, EmptyNote, num, text, type AtomProps } from "../shared";

export default function SchemaQr({ props, emit }: AtomProps<"schema_qr">) {
  const initialUrl = text(props.url);
  const label = text(props.label);
  const sub = text(props.sub);
  const size = clamp(Math.round(num(props.size, 220)), 80, 320);
  const isInteractive = bool(props.is_interactive, false);

  const [value, setValue] = useState(initialUrl);
  const [dataUrl, setDataUrl] = useState<string>("");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (!initialUrl && typeof window !== "undefined") {
      setValue(window.location.href);
    } else {
      setValue(initialUrl);
    }
  }, [initialUrl]);

  useEffect(() => {
    const target = value.trim();
    if (!target) {
      setDataUrl("");
      setError("");
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(target, { width: size, margin: 2, errorCorrectionLevel: "M" })
      .then((url) => {
        if (!cancelled) {
          setDataUrl(url);
          setError("");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDataUrl("");
          setError("Could not generate QR code.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [value, size]);

  return (
    <AtomCard bodyClassName="flex flex-col items-center gap-3 text-center">
      {dataUrl ? (
        <img
          src={dataUrl}
          alt={label ? `QR code for ${label}` : "QR code"}
          width={size}
          height={size}
          className="rounded-xl border border-[var(--aurora-line)] bg-white p-1.5 shadow-sm"
          style={{ width: size, height: size }}
        />
      ) : error ? (
        <EmptyNote>{error}</EmptyNote>
      ) : (
        <div
          className="flex items-center justify-center rounded-xl border border-dashed border-[var(--aurora-line2)] bg-[var(--aurora-glass2)] text-[12px] text-[var(--aurora-text3)]"
          style={{ width: size, height: size }}
        >
          QR
        </div>
      )}

      {isInteractive ? (
        <input
          type="text"
          aria-label="QR code URL or text"
          placeholder="Enter a URL…"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            emit("change");
          }}
          className="w-full max-w-[320px] rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] px-3 py-2 text-[13px] text-[var(--aurora-text)] placeholder:text-[var(--aurora-text3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]"
        />
      ) : null}

      {label ? (
        <div className="text-[14px] font-semibold text-[var(--aurora-text)]">{label}</div>
      ) : null}
      {sub ? <div className="text-[12px] text-[var(--aurora-text3)]">{sub}</div> : null}
    </AtomCard>
  );
}
