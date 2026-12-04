"use client";

import { length, MotionStyles, pick, type AtomProps } from "../shared";

const GLITCH_CSS = `
.a2ui-glitch-text {
  position: relative;
  display: inline-block;
  font-weight: 800;
  letter-spacing: 0.04em;
  line-height: 1.15;
  color: #06b6d4;
}
.a2ui-glitch-text::before,
.a2ui-glitch-text::after {
  content: attr(data-t);
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.a2ui-glitch-text::before {
  left: -2px;
  color: #f43f5e;
  clip-path: polygon(0 0, 100% 0, 100% 38%, 0 38%);
  animation: a2ui-glitch-text-a 3.5s infinite;
}
.a2ui-glitch-text::after {
  left: 2px;
  color: #3b82f6;
  clip-path: polygon(0 62%, 100% 62%, 100% 100%, 0 100%);
  animation: a2ui-glitch-text-b 3.5s infinite;
}
@keyframes a2ui-glitch-text-a {
  0%, 88%, 100% { transform: none; }
  89% { transform: translateX(-3px); }
  92% { transform: translateX(3px); }
  95% { transform: translateX(-1px); }
}
@keyframes a2ui-glitch-text-b {
  0%, 88%, 100% { transform: none; }
  89% { transform: translateX(3px); }
  92% { transform: translateX(-3px); }
  95% { transform: translateX(1px); }
}
@media (prefers-reduced-motion: reduce) {
  .a2ui-glitch-text::before,
  .a2ui-glitch-text::after {
    animation: none;
  }
}
`;

export default function GlitchText({ props }: AtomProps<"glitch_text">) {
  const label = pick(props, "text", "title", "label");
  if (!label) return null;
  const fontSize = length(props.size, "2rem");

  return (
    <div data-a2ui-motion className="my-2 min-w-0">
      <MotionStyles />
      <style href="a2ui-glitch-text" precedence="default">
        {GLITCH_CSS}
      </style>
      <span className="a2ui-glitch-text max-w-full break-words" data-t={label} style={{ fontSize }}>
        {label}
      </span>
    </div>
  );
}
