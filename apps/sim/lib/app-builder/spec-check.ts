import { validateSpec, type Spec } from "@json-render/core";
import type { ZodType } from "zod";
import { auroraCatalog } from "./catalog";

/**
 * Keys the catalog's Zod schema marks required, though the prompt documents them as optional and the
 * renderer tolerates them missing. Reporting them would flag valid specs.
 */
const OPTIONAL_ELEMENT_KEYS = new Set(["visible", "children"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A `$state`, `$bindState`, `$computed`, or `$template` expression is resolved at render time, so its shape is not checked. */
function isDynamicValue(value: unknown): boolean {
  return isRecord(value) && Object.keys(value).some((key) => key.startsWith("$"));
}

function isDynamicAt(root: unknown, path: PropertyKey[]): boolean {
  let current: unknown = root;
  for (const segment of path) {
    if (isDynamicValue(current)) return true;
    if (!isRecord(current) && !Array.isArray(current)) return false;
    current = (current as Record<PropertyKey, unknown>)[segment];
  }
  return isDynamicValue(current);
}

/**
 * The catalog's top-level validation checks element types and structure only. Each element's props are
 * checked here against its component schema, so a bad enum or a missing field reaches the repair turn.
 */
function readPropIssues(spec: Spec): string[] {
  const components: Record<string, { props: ZodType } | undefined> = auroraCatalog.data.components;
  const issues: string[] = [];
  for (const [key, element] of Object.entries(spec.elements)) {
    const definition = components[element.type];
    if (!definition) continue;
    const props: unknown = element.props ?? {};
    const result = definition.props.safeParse(props);
    if (result.success) continue;
    for (const issue of result.error.issues) {
      if (isDynamicAt(props, issue.path)) continue;
      const path = issue.path.length ? `.${issue.path.join(".")}` : "";
      issues.push(`elements.${key}.props${path}: ${issue.message}`);
    }
  }
  return issues;
}

/** Containers that exclusively own their child panels (so if a child is also listed in an outer container, the outer reference is the duplicate). */
const EXCLUSIVE_OWNERS = new Set(["tab_group", "modal", "collapsible_panel"]);

/** Flags any element key referenced in more than one parent's children array (which causes it to render twice). */
function readDuplicateChildIssues(spec: Spec): string[] {
  const parentsByChild = new Map<string, string[]>();
  for (const [parentKey, element] of Object.entries(spec.elements ?? {})) {
    const children = Array.isArray(element.children) ? element.children : [];
    for (const childKey of children) {
      if (typeof childKey !== "string") continue;
      const list = parentsByChild.get(childKey) ?? [];
      list.push(parentKey);
      parentsByChild.set(childKey, list);
    }
  }
  const issues: string[] = [];
  for (const [childKey, parents] of parentsByChild) {
    if (parents.length > 1) {
      issues.push(
        `elements.${childKey} is referenced in children of multiple parents (${parents.join(", ")}). Each element must belong to only one parent.`,
      );
    }
  }
  return issues;
}

/**
 * Removes duplicate parent->child references so no element renders twice. When an element is listed in both
 * an exclusive container (tab_group, modal, collapsible_panel) and another parent (such as the root page),
 * keeps it only inside the exclusive container; otherwise keeps the first non-root parent.
 */
export function dedupeSharedChildren(spec: Spec): { spec: Spec; fixes: string[] } {
  const elements = spec.elements ?? {};
  const parentsByChild = new Map<string, string[]>();
  for (const [parentKey, element] of Object.entries(elements)) {
    const children = Array.isArray(element.children) ? element.children : [];
    for (const childKey of new Set(children)) {
      if (typeof childKey !== "string") continue;
      const list = parentsByChild.get(childKey) ?? [];
      list.push(parentKey);
      parentsByChild.set(childKey, list);
    }
  }

  const removeFrom = new Map<string, Set<string>>();
  const fixes: string[] = [];
  for (const [childKey, parents] of parentsByChild) {
    if (parents.length <= 1) continue;
    const owner =
      parents.find((p) => EXCLUSIVE_OWNERS.has(elements[p]?.type ?? "")) ??
      parents.find((p) => p !== spec.root) ??
      parents[0];
    for (const parentKey of parents) {
      if (parentKey === owner) continue;
      const set = removeFrom.get(parentKey) ?? new Set<string>();
      set.add(childKey);
      removeFrom.set(parentKey, set);
      fixes.push(`Removed duplicate child "${childKey}" from "${parentKey}" (owned by "${owner}")`);
    }
  }

  if (!removeFrom.size) return { spec, fixes };
  const nextElements: Spec["elements"] = {};
  for (const [key, element] of Object.entries(elements)) {
    const drop = removeFrom.get(key);
    if (!drop || !Array.isArray(element.children)) {
      nextElements[key] = element;
      continue;
    }
    const seen = new Set<string>();
    const filtered = element.children.filter((childKey) => {
      if (typeof childKey !== "string" || drop.has(childKey) || seen.has(childKey)) return false;
      seen.add(childKey);
      return true;
    });
    nextElements[key] = { ...element, children: filtered };
  }
  return { spec: { ...spec, elements: nextElements }, fixes };
}

/** Lists where a generated spec breaks the catalog or a reference. An empty list means the spec renders as written. */
export function readSpecIssues(spec: Spec): string[] {
  const structural = validateSpec(spec)
    .issues.filter((issue) => issue.severity === "error")
    .map((issue) => issue.message);

  const check = auroraCatalog.validate(spec);
  const schema = check.success || !check.error
    ? []
    : check.error.issues
        .filter((issue) => !OPTIONAL_ELEMENT_KEYS.has(String(issue.path[issue.path.length - 1])))
        .map((issue) => `${issue.path.join(".") || "spec"}: ${issue.message}`);

  return [...structural, ...schema, ...readPropIssues(spec), ...readDuplicateChildIssues(spec)];
}
