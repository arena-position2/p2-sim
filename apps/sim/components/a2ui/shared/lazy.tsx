"use client";

import { lazy, Suspense, type ComponentType, type ReactNode } from "react";
import { Skeleton } from "@/components/app-builder/ui/skeleton";
import type { AtomContext } from "./types";

/** One atom as the registry sees it. Props are validated by the catalog before they reach the component. */
export type AtomComponent = (ctx: AtomContext) => ReactNode;

function AtomFallback() {
  return <Skeleton aria-hidden className="h-16 w-full rounded-2xl bg-[var(--aurora-glass2)]" />;
}

/** Wraps an atom module in React.lazy so the 576 atoms load on first use instead of in the page bundle. */
export function lazyAtom<P>(loader: () => Promise<{ default: ComponentType<AtomContext<P>> }>): AtomComponent {
  const Loaded = lazy(loader);
  return function LazyAtom(ctx: AtomContext) {
    return (
      <Suspense fallback={<AtomFallback />}>
        <Loaded {...(ctx as AtomContext<P>)} />
      </Suspense>
    );
  };
}

/** Rendered for a catalog atom that has no component yet. */
export const MissingAtom: AtomComponent = ({ element }) => (
  <div className="rounded-2xl border border-dashed border-[var(--aurora-line2)] px-4 py-3 text-[12px] text-[var(--aurora-text3)]">
    {element?.type ?? "This atom"} is not available yet.
  </div>
);
