"use client";

import { Avatar, bool, pick, text, type AtomProps } from "../shared";

export default function Me({ props }: AtomProps<"me">) {
  const position = text(props.position, "inline").toLowerCase();
  const showName = bool(props.show_name, true);
  const name = pick(props, "name", "label", "user", "email") || "You";
  const subtitle = pick(props, "role", "email");
  const avatar = props.avatar ?? props.image_url ?? props.photo;

  return (
    <div className={`flex min-w-0 ${position === "top-right" ? "justify-end" : "justify-start"}`}>
      <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] py-1 pl-1 pr-3 text-[13px] text-[var(--aurora-text)]">
        <Avatar name={name} src={avatar} size={26} />
        {showName ? (
          <div className="flex min-w-0 items-baseline gap-1.5">
            <span className="truncate font-medium">{name}</span>
            {subtitle && subtitle !== name ? (
              <span className="truncate text-[11px] text-[var(--aurora-text3)]">{subtitle}</span>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
