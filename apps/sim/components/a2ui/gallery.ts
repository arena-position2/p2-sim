import type { Spec } from "@json-render/core";
import { atomPayload } from "./demos.generated";
import { A2UI_ATOM_NAMES, type A2uiAtomName } from "./schemas.generated";
import { A2UI_PORTED_ATOMS } from "./registry.generated";

/** The letters a range such as "a-b", "h-l,m" or "s" covers. Empty means every letter. */
export function lettersOf(range: string): Set<string> {
  const letters = new Set<string>();
  for (const part of range.toLowerCase().split(/[\s,]+/).filter(Boolean)) {
    const [from, to = from] = part.split("-");
    if (!from || !/^[a-z]$/.test(from) || !/^[a-z]$/.test(to)) continue;
    for (let code = from.charCodeAt(0); code <= to.charCodeAt(0); code += 1) letters.add(String.fromCharCode(code));
  }
  return letters;
}

/** The atoms a gallery range shows, in catalog order. */
export function galleryAtoms(range = ""): A2uiAtomName[] {
  const letters = lettersOf(range);
  return A2UI_ATOM_NAMES.filter((name) => !letters.size || letters.has(name[0] ?? ""));
}

/**
 * A json-render spec that renders every atom in a letter range with its demo payload, each in a titled card,
 * for a manual review of a batch on the POC page. It goes through the real catalog and registry.
 */
export function a2uiGallerySpec(range = ""): Spec {
  const atoms = galleryAtoms(range);
  const ported = new Set<string>(A2UI_PORTED_ATOMS);
  const elements: Record<string, unknown> = {
    root: { type: "columns", props: { items: [] }, children: ["header", ...atoms.map((name) => `card-${name}`)] },
    header: {
      type: "page_header",
      props: { title: "A2UI atom gallery", subtitle: `${atoms.length} atoms${range ? ` (${range})` : ""}` },
      children: [],
    },
  };
  for (const name of atoms) {
    elements[`card-${name}`] = {
      type: "glass_card",
      props: { title: ported.has(name) ? name : `${name} (not ported yet)` },
      children: [`atom-${name}`],
    };
    elements[`atom-${name}`] = { type: name, props: atomPayload(name), children: [] };
  }
  return { root: "root", elements } as unknown as Spec;
}
