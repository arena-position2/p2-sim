"use client";

import { length, type AtomProps } from "../shared";

export default function Spacer({ props }: AtomProps<"spacer">) {
  const height = length(props.height, "24px") ?? "24px";
  return <div aria-hidden="true" className="w-full shrink-0" style={{ height }} />;
}
