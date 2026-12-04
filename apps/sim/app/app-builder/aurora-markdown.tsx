"use client";

import type { ReactNode } from "react";
import { Lightbulb } from "lucide-react";
import ReactMarkdown, { type Components, type Options } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@sim/emcn";
import { safeRemoteImageSrc } from "./safe-remote-image-src";

function nodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (node && typeof node === "object" && "props" in node) {
    return nodeText((node as { props?: { children?: ReactNode } }).props?.children);
  }
  return "";
}

function isVisualOpportunity(children: ReactNode): boolean {
  return /^visual opportunity\b/i.test(nodeText(children).trim());
}

function VisualOpportunity({ children }: { children: ReactNode }) {
  const body = nodeText(children).replace(/^visual opportunity[:\s]*/i, "").trim();
  return (
    <aside className="my-4 flex gap-3 rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-warn-bg)] px-4 py-3 text-[var(--aurora-warn-text)]">
      <Lightbulb className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0">
        <p className="text-[12px] font-bold tracking-[0.08em] uppercase">Visual opportunity</p>
        {body ? <p className="mt-1 text-[14px] leading-6">{body}</p> : children}
      </div>
    </aside>
  );
}

const COMPONENTS: Components = {
  h1: ({ children }) => (
    <h1 className="mt-2 mb-3 border-b border-[#6b81f2] pb-3 text-[26px] font-bold tracking-[-0.03em] text-[var(--aurora-text)] first:mt-0">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-6 mb-2 border-l-2 border-[#6b81f2] pl-3 text-[18px] font-semibold text-[var(--aurora-text)] first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-4 mb-1 text-[15px] font-semibold text-[var(--aurora-text)] first:mt-0">
      {children}
    </h3>
  ),
  p: ({ children }) =>
    isVisualOpportunity(children) ? (
      <VisualOpportunity>{children}</VisualOpportunity>
    ) : (
      <p className="my-2 text-[15px] leading-7">{children}</p>
    ),
  strong: ({ children }) => (
    <strong className="font-semibold text-[var(--aurora-text)]">{children}</strong>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="break-words text-[var(--aurora-accent-2)] underline-offset-2 hover:underline"
    >
      {children}
    </a>
  ),
  ul: ({ children }) => <ul className="my-2 list-disc space-y-1 pl-5">{children}</ul>,
  ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 pl-5">{children}</ol>,
  li: ({ children }) => <li className="text-[15px] leading-7 marker:text-[var(--aurora-text3)]">{children}</li>,
  hr: () => <hr className="my-4 h-px border-0 bg-[#6b81f2]" />,
  blockquote: ({ children }) =>
    isVisualOpportunity(children) ? (
      <VisualOpportunity>{children}</VisualOpportunity>
    ) : (
      <blockquote className="my-3 border-l-2 border-[#6b81f2] pl-3 text-[var(--aurora-text2)] italic">
        {children}
      </blockquote>
    ),
  code: ({ children }) => (
    <code className="rounded bg-[var(--aurora-glass2)] px-1 py-0.5 text-[12px]">{children}</code>
  ),
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto rounded-xl border border-[var(--aurora-line)]">
      <table className="w-full border-collapse text-left text-[13px]">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-[var(--aurora-glass2)]">{children}</thead>,
  th: ({ children }) => (
    <th className="border-b border-[var(--aurora-line)] px-3 py-2 font-semibold text-[var(--aurora-text)]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-[var(--aurora-line)] px-3 py-2 align-top">{children}</td>
  ),
  mark: ({ children, title }) => (
    <mark
      title={title}
      className="rounded-[4px] bg-[rgba(45,212,191,0.16)] px-0.5 text-[var(--aurora-text)]"
    >
      {children}
    </mark>
  ),
  img: ({ src, alt }) => {
    const safeSrc = safeRemoteImageSrc(typeof src === "string" ? src : null);
    if (!safeSrc) return null;
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={safeSrc}
        alt={alt ?? ""}
        referrerPolicy="no-referrer"
        className="my-3 max-w-full rounded-xl border border-[var(--aurora-line)]"
      />
    );
  },
};

type AuroraMarkdownProps = {
  markdown: string;
  className?: string;
  remarkPlugins?: NonNullable<Options["remarkPlugins"]>;
};

export function AuroraMarkdown({ markdown, className, remarkPlugins = [] }: AuroraMarkdownProps) {
  return (
    <div className={cn("min-w-0 text-[15px] leading-7 text-[var(--aurora-text)]", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm, ...remarkPlugins]} components={COMPONENTS}>
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
