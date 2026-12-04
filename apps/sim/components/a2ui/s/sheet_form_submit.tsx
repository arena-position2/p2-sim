"use client";

import { useId, useState, type FormEvent } from "react";
import { CheckCircle2, FileSpreadsheet, RotateCcw } from "lucide-react";
import {
  AtomCard,
  bool,
  clamp,
  color,
  EmptyNote,
  num,
  Pill,
  pick,
  records,
  text,
  type AtomProps,
} from "../shared";

const ALLOWED_INPUT_TYPES = new Set(["text", "email", "number", "tel", "url", "date"]);

export default function SheetFormSubmit({ props, emit }: AtomProps<"sheet_form_submit">) {
  const formId = useId();
  const title = text(props.title, "Submit to Sheet");
  const sheetName = text(props.sheet_name, "Sheet1");
  const spreadsheetId = text(props.spreadsheet_id);
  const submitLabel = text(props.submit_label, "Submit");
  const accent = color(props.accent);

  const rawFields = Array.isArray(props.fields) ? records(props.fields) : [];
  const fields =
    rawFields.length > 0
      ? rawFields
      : spreadsheetId || text(props.title)
        ? [{ label: "Response", name: "response", type: "text", placeholder: "Enter response…" }]
        : [];

  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);

  if (!fields.length) {
    return (
      <AtomCard title={title}>
        <EmptyNote>No form fields configured.</EmptyNote>
      </AtomCard>
    );
  }

  const updateField = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    emit("change");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    let hasAnyValue = false;

    fields.forEach((f, idx) => {
      const key = pick(f, "name", "label") || `col_${idx}`;
      const label = pick(f, "label", "name") || `Field ${idx + 1}`;
      const val = (values[key] ?? "").trim();
      if (val) hasAnyValue = true;
      const isRequired = bool(f.required, false);
      const fType = text(f.type, "text").toLowerCase();

      if (isRequired && !val) {
        nextErrors[key] = `${label} is required.`;
      } else if (val && fType === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        nextErrors[key] = "Enter a valid email address.";
      }
    });

    if (!hasAnyValue && Object.keys(nextErrors).length === 0) {
      const firstKey = pick(fields[0], "name", "label") || "col_0";
      nextErrors[firstKey] = "Please enter at least one value before submitting.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmittedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    emit("submit");
  };

  const handleReset = () => {
    setValues({});
    setErrors({});
    setSubmittedAt(null);
  };

  const inputBase =
    "w-full rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3 py-2 text-[14px] text-[var(--aurora-text)] placeholder:text-[var(--aurora-text3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]";

  const shortId = spreadsheetId.length > 20 ? `${spreadsheetId.slice(0, 20)}…` : spreadsheetId;

  return (
    <AtomCard
      title={title}
      actions={
        <Pill tone="neutral">
          <FileSpreadsheet aria-hidden className="size-3" />
          {sheetName}
        </Pill>
      }
      footer={
        spreadsheetId ? (
          <div className="truncate font-mono text-[11px] text-[var(--aurora-text3)]">
            Target sheet: {shortId} · {sheetName}
          </div>
        ) : undefined
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
        {fields.map((f, idx) => {
          const key = pick(f, "name", "label") || `col_${idx}`;
          const label = pick(f, "label", "name") || `Field ${idx + 1}`;
          const fType = text(f.type, "text").toLowerCase();
          const placeholder = text(f.placeholder);
          const isRequired = bool(f.required, false);
          const fieldId = `${formId}-${idx}`;
          const err = errors[key];
          const val = values[key] ?? "";

          return (
            <div key={key} className="flex flex-col gap-1">
              <label
                htmlFor={fieldId}
                className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--aurora-text3)]"
              >
                {label}
                {isRequired ? <span className="ml-0.5 text-[var(--aurora-bad-text)]">*</span> : null}
              </label>

              {fType === "textarea" ? (
                <textarea
                  id={fieldId}
                  name={key}
                  rows={clamp(Math.round(num(f.rows, 3)), 2, 12)}
                  placeholder={placeholder}
                  aria-invalid={Boolean(err)}
                  value={val}
                  onChange={(e) => updateField(key, e.target.value)}
                  className={`${inputBase} resize-y`}
                />
              ) : (
                <input
                  id={fieldId}
                  name={key}
                  type={ALLOWED_INPUT_TYPES.has(fType) ? fType : "text"}
                  placeholder={placeholder}
                  aria-invalid={Boolean(err)}
                  value={val}
                  onChange={(e) => updateField(key, e.target.value)}
                  className={inputBase}
                />
              )}

              {err ? (
                <p role="alert" className="text-[12px] text-[var(--aurora-bad-text)]">
                  {err}
                </p>
              ) : null}
            </div>
          );
        })}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center justify-center rounded-xl px-5 py-2 text-[14px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] focus-visible:ring-offset-2"
            style={{ background: accent }}
          >
            {submitLabel}
          </button>

          {submittedAt ? (
            <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--aurora-done)]">
              <CheckCircle2 aria-hidden className="size-4 shrink-0" />
              <span>Submitted at {submittedAt}</span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[var(--aurora-text3)] hover:text-[var(--aurora-text)]"
              >
                <RotateCcw aria-hidden className="size-3" />
                Reset
              </button>
            </div>
          ) : null}
        </div>
      </form>
    </AtomCard>
  );
}
