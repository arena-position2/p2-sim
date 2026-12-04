"use client";

import {
  animation,
  AtomCard,
  EmptyNote,
  itemsOf,
  MotionStyles,
  pick,
  Rich,
  text,
  type AtomProps,
} from "../shared";

export default function ChatSequence({ props }: AtomProps<"chat_sequence">) {
  const messages = itemsOf(props, "messages");

  if (!messages.length) {
    return (
      <AtomCard>
        <EmptyNote>No messages in conversation</EmptyNote>
      </AtomCard>
    );
  }

  return (
    <AtomCard bodyClassName="flex flex-col gap-3" className="bg-[var(--aurora-inset)]">
      <MotionStyles />
      <div data-a2ui-motion className="flex flex-col gap-3" role="log" aria-label="Conversation">
        {messages.map((msg, index) => {
          const role = text(msg.role, "assistant").toLowerCase();
          const align = text(msg.align).toLowerCase();
          const isUser = align === "right" || (align !== "left" && role !== "assistant" && role !== "ai" && role !== "bot");
          const sender = pick(msg, "name", "sender", "author") || (isUser ? "You" : "Assistant");
          const body = pick(msg, "text", "content", "message", "body");

          return (
            <div
              key={index}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
              style={{ animation: animation("fade-up", 380, Math.min(index * 180, 1400)) }}
            >
              <span className="mb-1 px-1 text-[11px] font-medium text-[var(--aurora-text3)]">
                {sender}
              </span>
              <div
                className={
                  isUser
                    ? "max-w-[84%] rounded-2xl rounded-br-sm bg-[image:var(--aurora-grad-primary)] px-3.5 py-2.5 text-white shadow-sm"
                    : "max-w-[84%] rounded-2xl rounded-bl-sm border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-3.5 py-2.5 text-[var(--aurora-text)] shadow-sm"
                }
              >
                <Rich
                  value={body}
                  className={isUser ? "text-[13.5px] leading-relaxed text-white [&_a]:text-white [&_code]:bg-white/15 [&_p]:text-white" : "text-[13.5px] leading-relaxed"}
                />
              </div>
            </div>
          );
        })}
      </div>
    </AtomCard>
  );
}
