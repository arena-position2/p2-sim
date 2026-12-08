import type { ReactNode } from 'react'
import type { z } from 'zod'
import type { A2UI_CATALOG, A2uiAtomName } from '../schemas.generated'

/** What json-render passes to every atom component. Mirrors `ComponentRenderProps` from @json-render/react. */
export type AtomContext<P = Record<string, unknown>> = {
  props: P
  children?: ReactNode
  /** Emits a named event. The element's `on` field maps it to actions such as runEndpoint. */
  emit: (event: string) => void | Promise<void>
  /** Reads an event's binding. `bound` is false when the element's `on` has no handler for it. */
  on?: (event: string) => { bound: boolean }
  /** Prop name to absolute state path, present when a prop uses $bindState or $bindItem. */
  bindings?: Record<string, string>
  loading?: boolean
  element?: { type: string }
}

/** The resolved props of one atom, inferred from its generated schema. */
export type AtomPropsOf<K extends A2uiAtomName> = z.infer<(typeof A2UI_CATALOG)[K]['props']>

/** The context one atom's component receives. */
export type AtomProps<K extends A2uiAtomName> = AtomContext<AtomPropsOf<K>>

/**
 * A letter folder's demo payloads. Partial because gallery demos omit runtime defaults that the
 * generated schema still marks required via `any()`.
 */
export type A2uiDemos = {
  [K in A2uiAtomName]?: Partial<z.input<(typeof A2UI_CATALOG)[K]['props']>>
}
