"use client";

import { ArrowUp, Paperclip, Square } from "lucide-react";
import type { KeyboardEvent } from "react";
import { bool, isRec, list, text, useAtomValue, type AtomProps } from "../shared";

export default function ChatComposer({ props, emit, bindings }: AtomProps<"chat_composer">) {
  const [draft, setDraft] = useAtomValue<string>(props.value ?? undefined, bindings?.value, "");
  const streaming = text(props.status) === "streaming";
  const disabled = bool(props.disabled);
  const names = list(props.attachments)
    .map((item) => (isRec(item) ? text(item.name) : text(item)))
    .filter(Boolean);
  const canSend = !disabled && !streaming && draft.trim().length > 0;

  const send = () => {
    if (canSend) emit("send");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  };

  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-card)] p-3 shadow-sm focus-within:ring-2 focus-within:ring-[var(--aurora-accent)]/40">
      {names.length ? (
        <div className="flex flex-wrap gap-1.5">
          {names.map((name, index) => (
            <span
              key={`${name}-${index}`}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 text-[12px] text-[var(--aurora-text2)]"
            >
              <Paperclip aria-hidden className="size-3 shrink-0" />
              <span className="truncate">{name}</span>
            </span>
          ))}
        </div>
      ) : null}
      <textarea
        rows={1}
        value={draft}
        placeholder={text(props.placeholder, "Message")}
        disabled={disabled}
        aria-label={text(props.placeholder, "Message")}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        className="max-h-40 min-h-[24px] w-full resize-none bg-transparent text-[14px] leading-relaxed text-[var(--aurora-text)] placeholder:text-[var(--aurora-text3)] focus-visible:outline-none disabled:opacity-60"
      />
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1">
          <button
            type="button"
            aria-label="Attach file"
            disabled={disabled}
            onClick={() => emit("attach")}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-[var(--aurora-text2)] transition-colors hover:bg-[var(--aurora-selected)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Paperclip aria-hidden className="size-4" />
          </button>
          {props.model ? <span className="truncate text-[12px] text-[var(--aurora-text3)]">{text(props.model)}</span> : null}
        </div>
        {streaming ? (
          <button
            type="button"
            aria-label="Stop generating"
            onClick={() => emit("stop")}
            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] transition-colors hover:bg-[var(--aurora-selected)]"
          >
            <Square aria-hidden className="size-3.5 fill-current" />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Send message"
            disabled={!canSend}
            onClick={send}
            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[image:var(--aurora-grad-primary)] text-white shadow-sm transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowUp aria-hidden className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}
