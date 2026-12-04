"use client";

import { Fragment } from "react";
import { A2UI_CATALOG, type A2uiAtomName } from "../schemas.generated";
import { A2UI_COMPONENTS } from "../registry.generated";
import { isRec, list, text, type Rec } from "./coerce";

const NOOP = () => {};

function isAtomName(name: string): name is A2uiAtomName {
  return Object.hasOwn(A2UI_CATALOG, name);
}

/** The atom type of a nested block: `type`, `component` or `atom`. */
export function blockType(block: Rec): string {
  return text(block.type ?? block.component ?? block.atom);
}

/**
 * Renders atom blocks nested inside a container payload (`blocks`, `children`, `left`, ...). Each block is
 * `{ type, ...props }`. Nested blocks are display-only: they are outside the json-render element tree, so they
 * have no `on` events or state bindings. Strings render as paragraphs; unknown types are skipped.
 */
export function AtomBlocks({ blocks }: { blocks: unknown }) {
  const items = isRec(blocks) && !Array.isArray(blocks) && blockType(blocks) ? [blocks] : list(blocks);
  return (
    <>
      {items.map((block, index) => {
        if (typeof block === "string") {
          return (
            <p key={index} className="text-[14px] leading-6 text-[var(--aurora-text)]">
              {block}
            </p>
          );
        }
        if (!isRec(block)) return null;
        const type = blockType(block);
        if (!isAtomName(type)) return null;
        const { type: _type, component: _component, atom: _atom, ...props } = block;
        const Atom = A2UI_COMPONENTS[type];
        return (
          <Fragment key={index}>
            <Atom props={props} emit={NOOP} element={{ type }} />
          </Fragment>
        );
      })}
    </>
  );
}

/** True when a value holds at least one nested atom block. */
export function hasBlocks(value: unknown): boolean {
  return list(value).some((block) => isRec(block) && isAtomName(blockType(block)));
}
