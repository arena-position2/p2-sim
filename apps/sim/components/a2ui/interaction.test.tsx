/** @vitest-environment jsdom */

import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { type ComponentType, useMemo } from 'react'
import { createStateStore, type StateStore } from '@json-render/core'
import { JSONUIProvider, useStateStore } from '@json-render/react'
import { act, fireEvent, render } from '@testing-library/react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { handlers as buildHandlers, registry } from '@/lib/app-builder/registry'
import examples from './examples.generated.json'
import index from './index.generated.json'
import { isAllowlisted } from './interaction-allowlist'
import { A2UI_CATALOG } from './schemas.generated'
import type { AtomContext } from './shared/types'

type AtomModule = { default: ComponentType<AtomContext> }
type DemoModule = { DEMOS: Record<string, Record<string, unknown> | undefined> }

const atomLoaders = import.meta.glob<AtomModule>('./*/*.tsx')
const demoLoaders = import.meta.glob<DemoModule>('./*/demos*.ts')
const only = (process.env.A2UI_ATOMS ?? '')
  .split(',')
  .map((part) => part.trim())
  .filter(Boolean)
const exampleByName: Record<string, Record<string, unknown>> = examples

/** Props that carry a user choice. When an atom declares one, the harness binds it to state, like a spec would. */
const CHOICE_PROPS = [
  'value',
  'selected',
  'selection',
  'active',
  'active_index',
  'active_tab',
  'open',
  'checked',
  'current',
  'page',
  'step',
  'expanded',
  'rating',
  'quantity',
  'index',
] as const

const INTERACTIVE_SELECTOR = [
  'button',
  '[role=button]',
  '[role=tab]',
  '[role=option]',
  '[role=checkbox]',
  '[role=switch]',
  '[role=radio]',
  '[role=menuitem]',
  'input',
  'select',
  'textarea',
].join(',')

const MAX_ELEMENTS_PER_ATOM = 12

type Outcome = 'emit' | 'state' | 'dom' | 'reveal' | 'effect' | 'inert' | 'disabled' | 'current'
type ElementReport = {
  selector: string
  label: string
  outcome: Outcome
  events: string[]
  choice: boolean
}
type AtomReport = {
  atom: string
  renderError?: string
  bound: string[]
  elements: ElementReport[]
}

const atoms = Object.entries(atomLoaders)
  .filter(([path]) => !path.startsWith('./shared/') && !/\/_[^/]+$/.test(path))
  .map(([path, load]) => {
    const [, letter = '', name = path] = path.match(/^\.\/([^/]+)\/(.+)\.tsx$/) ?? []
    return { name, letter, load, path }
  })
  .filter(({ name, letter }) => !only.length || only.includes(name) || only.includes(letter))
  .sort((a, b) => (a.name < b.name ? -1 : 1))

async function payloadOf(name: string, letter: string): Promise<Record<string, unknown>> {
  for (const [path, load] of Object.entries(demoLoaders)) {
    if (!path.startsWith(`./${letter}/`)) continue
    const demo = (await load()).DEMOS[name]
    if (demo) return demo
  }
  return exampleByName[name] ?? {}
}

function schemaFields(name: string): string[] {
  const schema = (A2UI_CATALOG as Record<string, { props: { shape?: Record<string, unknown> } }>)[
    name
  ]?.props
  return schema?.shape ? Object.keys(schema.shape) : []
}

function boundPropsFor(name: string, payload: Record<string, unknown>): string[] {
  const fields = new Set([...schemaFields(name), ...Object.keys(payload)])
  return CHOICE_PROPS.filter((prop) => fields.has(prop))
}

/** Renders one atom the way json-render does: bound props are re-read from the store on every change. */
function Harness({
  Atom,
  props,
  bindings,
  onEmit,
}: {
  Atom: ComponentType<AtomContext>
  props: Record<string, unknown>
  bindings: Record<string, string>
  onEmit: (event: string) => void
}) {
  const { state } = useStateStore()
  const resolved = useMemo(() => {
    const next = { ...props }
    for (const [prop, path] of Object.entries(bindings)) {
      const segments = path.split('/').filter(Boolean)
      let current: unknown = state
      for (const segment of segments)
        current = (current as Record<string, unknown> | undefined)?.[segment]
      next[prop] = current
    }
    return next
  }, [props, bindings, state])
  return <Atom props={resolved} bindings={bindings} emit={onEmit} element={{ type: 'atom' }} />
}

function labelOf(element: Element): string {
  const aria = element.getAttribute('aria-label')
  const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim()
  const name = element.getAttribute('name') ?? element.getAttribute('placeholder') ?? ''
  return (aria || text || name || element.tagName.toLowerCase()).slice(0, 60)
}

function describeElement(element: Element): string {
  const role = element.getAttribute('role')
  const type = element.getAttribute('type')
  return `${element.tagName.toLowerCase()}${role ? `[role=${role}]` : ''}${type ? `[type=${type}]` : ''}`
}

function isDisabled(element: Element): boolean {
  return (
    (element as HTMLButtonElement).disabled === true ||
    element.getAttribute('aria-disabled') === 'true' ||
    element.closest('fieldset[disabled]') !== null
  )
}

/** Re-choosing the current tab, page, or radio is a correct no-op. */
function isCurrentChoice(element: Element): boolean {
  if (element.getAttribute('aria-selected') === 'true') return true
  // The pressed button of a segmented control.
  if (element.getAttribute('aria-pressed') === 'true' && element.closest('[role=group]'))
    return true
  const current = element.getAttribute('aria-current')
  if (current && current !== 'false') return true
  return (
    element.tagName === 'INPUT' &&
    element.getAttribute('type') === 'radio' &&
    (element as HTMLInputElement).checked
  )
}

/** A user choice a spec must be able to read, so changing only the DOM is not enough. */
function isChoice(element: Element): boolean {
  const role = element.getAttribute('role') ?? ''
  // A search box filters the atom's own list; the pick it leads to is the choice.
  if (role === 'combobox' || role === 'searchbox' || element.getAttribute('type') === 'search')
    return false
  if (['tab', 'option', 'radio', 'checkbox', 'switch', 'menuitem'].includes(role)) return true
  return ['INPUT', 'SELECT', 'TEXTAREA'].includes(element.tagName)
}

function interactiveElements(container: HTMLElement): Element[] {
  return [...container.querySelectorAll(INTERACTIVE_SELECTOR)].filter((element) => {
    const type = (element.getAttribute('type') ?? '').toLowerCase()
    if (element.tagName === 'INPUT' && (type === 'hidden' || type === 'file')) return false
    // A wrapper role (an option holding a button) is driven through the control inside it.
    return element.querySelector(INTERACTIVE_SELECTOR) === null
  })
}

function interact(element: Element) {
  const tag = element.tagName
  const type = (element.getAttribute('type') ?? '').toLowerCase()
  if (tag === 'SELECT') {
    const select = element as HTMLSelectElement
    const options = [...select.options]
    const next = options.find((option) => option.value !== select.value) ?? options[0]
    fireEvent.change(select, { target: { value: next?.value ?? '' } })
    return
  }
  if (
    tag === 'TEXTAREA' ||
    (tag === 'INPUT' &&
      !['checkbox', 'radio', 'button', 'submit', 'range', 'date', 'number'].includes(type))
  ) {
    fireEvent.change(element, { target: { value: 'probe value' } })
    fireEvent.keyDown(element, { key: 'Enter', code: 'Enter' })
    return
  }
  if (tag === 'INPUT' && type === 'range') {
    const input = element as HTMLInputElement
    const max = Number(input.max || 100)
    fireEvent.change(input, {
      target: { value: String(Math.max(Number(input.min || 0), max - 1)) },
    })
    return
  }
  if (tag === 'INPUT' && type === 'number') {
    fireEvent.change(element, { target: { value: '7' } })
    return
  }
  if (tag === 'INPUT' && type === 'date') {
    fireEvent.change(element, { target: { value: '2026-12-10' } })
    return
  }
  fireEvent.click(element)
}

let effectCount = 0
const reports: AtomReport[] = []

beforeAll(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const noop = () => undefined
  class StubObserver {
    observe = noop
    unobserve = noop
    disconnect = noop
    takeRecords = () => []
  }
  Object.assign(globalThis, {
    ResizeObserver: globalThis.ResizeObserver ?? StubObserver,
    IntersectionObserver: globalThis.IntersectionObserver ?? StubObserver,
  })
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: noop,
    removeListener: noop,
    addEventListener: noop,
    removeEventListener: noop,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
  window.scrollTo = noop as typeof window.scrollTo
  Element.prototype.scrollIntoView ??= noop
  Element.prototype.scrollTo ??= noop as typeof Element.prototype.scrollTo
  HTMLCanvasElement.prototype.getContext = (() =>
    null) as typeof HTMLCanvasElement.prototype.getContext
  HTMLMediaElement.prototype.play = () => Promise.resolve()
  HTMLMediaElement.prototype.pause = noop
  window.open = (() => {
    effectCount += 1
    return null
  }) as typeof window.open
  window.print = () => {
    effectCount += 1
  }
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: () => {
        effectCount += 1
        return Promise.resolve()
      },
    },
  })
})

afterAll(() => {
  vi.useRealTimers()
  const path = process.env.INTERACTION_REPORT_PATH
  if (path)
    writeFileSync(
      path,
      JSON.stringify({ generatedAt: new Date().toISOString(), atoms: reports }, null, 2)
    )
})

async function probeAtom(
  name: string,
  letter: string,
  load: () => Promise<AtomModule>
): Promise<AtomReport> {
  const { default: Atom } = await load()
  const payload = await payloadOf(name, letter)
  const bound = boundPropsFor(name, payload)
  const report: AtomReport = { atom: name, bound, elements: [] }

  const mount = () => {
    const seeded: Record<string, unknown> = {}
    for (const prop of bound) if (payload[prop] !== undefined) seeded[prop] = payload[prop]
    const store: StateStore = createStateStore({
      form: {},
      ui: {},
      filters: {},
      selection: {},
      run: { status: 'idle' },
      data: {},
      h: structuredClone(seeded),
    })
    const bindings = Object.fromEntries(bound.map((prop) => [prop, `/h/${prop}`]))
    const events: string[] = []
    const handlers = buildHandlers(
      () => () => undefined,
      () => store.getSnapshot()
    )
    const view = render(
      <JSONUIProvider store={store} registry={registry} handlers={handlers}>
        <Harness
          Atom={Atom}
          props={payload}
          bindings={bindings}
          onEmit={(event) => events.push(event)}
        />
      </JSONUIProvider>
    )
    return { view, store, events }
  }

  let count = 0
  try {
    const first = mount()
    count = Math.min(interactiveElements(first.view.container).length, MAX_ELEMENTS_PER_ATOM)
    first.view.unmount()
  } catch (error) {
    report.renderError = error instanceof Error ? error.message.slice(0, 200) : String(error)
    return report
  }

  for (let i = 0; i < count; i += 1) {
    let mounted: ReturnType<typeof mount> | null = null
    try {
      mounted = mount()
      const element = interactiveElements(mounted.view.container)[i]
      if (!element) continue
      const entry: ElementReport = {
        selector: describeElement(element),
        label: labelOf(element),
        outcome: 'inert',
        events: [],
        choice: isChoice(element),
      }
      if (isDisabled(element) || isCurrentChoice(element)) {
        entry.outcome = isDisabled(element) ? 'disabled' : 'current'
        report.elements.push(entry)
        continue
      }
      // The whole body, since tooltips and popovers render into portals outside the container.
      const htmlBefore = document.body.innerHTML
      const stateBefore = JSON.stringify(mounted.store.getSnapshot())
      const effectsBefore = effectCount
      await act(async () => {
        interact(element)
        await vi.advanceTimersByTimeAsync(50)
      })
      entry.events = [...mounted.events]
      if (mounted.events.length) entry.outcome = 'emit'
      else if (JSON.stringify(mounted.store.getSnapshot()) !== stateBefore) entry.outcome = 'state'
      else if (effectCount !== effectsBefore) entry.outcome = 'effect'
      else if (document.body.innerHTML !== htmlBefore) entry.outcome = 'dom'
      else if (!entry.choice) {
        // A chart point or tooltip trigger whose behaviour is revealing detail on hover or keyboard focus.
        await act(async () => {
          fireEvent.mouseEnter(element)
          fireEvent.pointerMove(element)
          fireEvent.focus(element)
          await vi.advanceTimersByTimeAsync(400)
        })
        if (document.body.innerHTML !== htmlBefore) entry.outcome = 'reveal'
      }
      report.elements.push(entry)
    } catch (error) {
      report.elements.push({
        selector: '?',
        label: `interaction threw: ${error instanceof Error ? error.message.slice(0, 120) : String(error)}`,
        outcome: 'inert',
        events: [],
        choice: false,
      })
    } finally {
      mounted?.view.unmount()
    }
  }
  return report
}

describe.skipIf(!atoms.length)('a2ui atom interactions', () => {
  it.each(atoms)(
    '$name: every enabled interactive element emits, writes state, or visibly changes',
    async ({ name, letter, load }) => {
      const report = await probeAtom(name, letter, load)
      reports.push(report)
      const failing = report.elements
        .filter((element) => !isAllowlisted(name, element.label))
        .filter(
          (element) => element.outcome === 'inert' || (element.choice && element.outcome === 'dom')
        )
        .map((element) => `${element.outcome} ${element.selector} "${element.label}"`)
      expect(failing).toEqual([])
    },
    20_000
  )
})

type IndexEntry = { name: string; fields: string[] }
const GENERATOR = readFileSync(join(process.cwd(), 'scripts/a2ui/generate-schemas.ts'), 'utf8')

function blockOf(start: string, end: string): string {
  const from = GENERATOR.indexOf(start)
  return from < 0 ? '' : GENERATOR.slice(from, GENERATOR.indexOf(end, from))
}

/** Fields Arena declares: every field of a local atom, and the extra fields added to upstream atoms. */
const ARENA_FIELDS: Map<string, string[] | 'all'> = (() => {
  const out = new Map<string, string[] | 'all'>()
  for (const match of blockOf('const LOCAL_ATOMS', '\n};\n').matchAll(
    /^ {2}([a-z][a-z0-9_]*): \{$/gm
  )) {
    if (match[1]) out.set(match[1], 'all')
  }
  for (const match of blockOf('const EXTRA_FIELDS', '\n};\n').matchAll(
    /^ {2}([a-z][a-z0-9_]*): \{([^}]*)\}/gm
  )) {
    if (match[1] && match[2])
      out.set(
        match[1],
        [...match[2].matchAll(/([a-z_]+):/g)].map((field) => field[1] ?? '')
      )
  }
  return out
})()

/** A declared prop the component never reads is a prop the model can set to no effect. */
function ignoredFields(name: string, letter: string, fields: string[]): string[] {
  const source = readFileSync(join(process.cwd(), 'components/a2ui', letter, `${name}.tsx`), 'utf8')
  return fields.filter((field) => !new RegExp(`\\b${field}\\b`).test(source))
}

describe.skipIf(only.length > 0)('a2ui prop passing', () => {
  const entries = (index as IndexEntry[]).filter((entry) => ARENA_FIELDS.has(entry.name))
  it.each(entries)('$name reads every prop Arena declares for it', ({ name, fields }) => {
    const declared = ARENA_FIELDS.get(name)
    expect(
      ignoredFields(name, name[0] ?? '', declared === 'all' ? fields : (declared ?? []))
    ).toEqual([])
  })

  it('reports declared-but-ignored props across the catalog', () => {
    const ignored = (index as IndexEntry[])
      .map((entry) => ({
        atom: entry.name,
        ignored: ignoredFields(entry.name, entry.name[0] ?? '', entry.fields),
      }))
      .filter((entry) => entry.ignored.length > 0)
    const path = process.env.PROP_REPORT_PATH
    if (path) writeFileSync(path, JSON.stringify(ignored, null, 2))
    expect(Array.isArray(ignored)).toBe(true)
  })
})
