"use client";

import {
  EmptyNote,
  initials,
  optNum,
  pick,
  records,
  safeMediaUrl,
  seriesColor,
  text,
  type AtomProps,
} from "../shared";

export default function AvatarGroup({ props }: AtomProps<"avatar_group">) {
  const allAvatars = records(props.avatars);
  const shown = allAvatars.slice(0, 6);
  const totalCount = optNum(props.total_count) ?? allAvatars.length;
  const surplus = Math.max(0, Math.round(totalCount) - shown.length);
  const label = text(props.label);

  if (!shown.length && !label) {
    return <EmptyNote>No avatars provided.</EmptyNote>;
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {shown.length > 0 ? (
        <div className="flex items-center" role="group" aria-label={label || "Avatar group"}>
          {shown.map((item, idx) => {
            const name = pick(item, "name", "label", "title") || `Member ${idx + 1}`;
            const imgUrl = safeMediaUrl(item.src ?? item.url ?? item.avatar_url ?? item.image);
            const overlap = idx > 0 ? "-ml-2.5" : "";
            return imgUrl ? (
              <img
                key={idx}
                src={imgUrl}
                alt={name}
                title={name}
                width={36}
                height={36}
                className={`size-9 shrink-0 rounded-full object-cover ring-2 ring-[var(--aurora-panel)] ${overlap}`}
              />
            ) : (
              <span
                key={idx}
                title={name}
                aria-label={name}
                className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white ring-2 ring-[var(--aurora-panel)] ${overlap}`}
                style={{ backgroundColor: seriesColor(idx) }}
              >
                {initials(name) || "?"}
              </span>
            );
          })}

          {surplus > 0 ? (
            <span
              aria-label={`${surplus} more`}
              className="-ml-2.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[11.5px] font-bold text-[var(--aurora-text2)] ring-2 ring-[var(--aurora-panel)]"
            >
              +{surplus}
            </span>
          ) : null}
        </div>
      ) : null}

      {label ? (
        <span className="text-[13px] font-medium text-[var(--aurora-text2)]">{label}</span>
      ) : null}
    </div>
  );
}
