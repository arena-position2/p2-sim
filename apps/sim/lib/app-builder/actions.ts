import type { Actions } from '@json-render/react'
import { generateId } from '@sim/utils/id'
import type { auroraCatalog } from './catalog'
import { auroraComputedFunctions } from './computed'
import { asRecord, readWorkflowEndpoints, type WorkflowEndpoint } from './curl'
import { downloadableOf, downloadValue } from './download'
import { RUN_IDLE, runEndpoint } from './runtime'

/** One run at a time per page. A new run or a stop aborts the previous one. */
let activeRun: AbortController | null = null

/**
 * Operation selectors in a curl body (such as `action: "list"`). Form values never supply them, so a form field cannot turn
 * a list call into a create. An explicit `input` on the runEndpoint action can still set them.
 */
const OPERATION_KEYS = ['action'] as const

function formInputs(form: unknown): Record<string, unknown> {
  const values = { ...asRecord(form) }
  for (const key of OPERATION_KEYS) delete values[key]
  return values
}

/** Reads a `/`-separated state path such as `/run/output/<blockId>`. */
function readStatePath(state: Record<string, unknown>, path: string): unknown {
  let current: unknown = state
  for (const segment of path.split('/').filter(Boolean)) {
    if (Array.isArray(current)) {
      current = current[Number(segment)]
    } else {
      current = asRecord(current)[segment]
    }
  }
  return current
}

/** Segments that would reach a prototype when a state path is written. */
const UNSAFE_PATH_SEGMENTS = new Set(['__proto__', 'constructor', 'prototype'])

/** Returns `state` with `value` written at a `/`-separated path. Containers along the path are copied, never mutated. */
export function writeStatePath(
  state: Record<string, unknown>,
  path: string,
  value: unknown
): Record<string, unknown> {
  const segments = path.split('/').filter(Boolean)
  if (segments.length === 0) return state
  return setAtSegments(state, segments, value) as Record<string, unknown>
}

function setAtSegments(node: unknown, segments: string[], value: unknown): unknown {
  const [head, ...rest] = segments
  if (head === undefined) return value
  if (Array.isArray(node)) {
    const index = Number(head)
    const copy = [...node]
    if (Number.isInteger(index) && index >= 0) copy[index] = setAtSegments(copy[index], rest, value)
    return copy
  }
  const record = asRecord(node)
  return { ...record, [head]: setAtSegments(record[head], rest, value) }
}

function markSelectedRows(
  state: Record<string, unknown>,
  rowsPath: string,
  ids: string[]
): Record<string, unknown> {
  const rows = readStatePath(state, rowsPath)
  if (!Array.isArray(rows)) return state
  const selected = new Set(ids)
  let changed = false
  const next = rows.map((row) => {
    const record = asRecord(row)
    const id = record.id
    const flag = (typeof id === 'string' || typeof id === 'number') && selected.has(String(id))
    if (record.selected === flag) return row
    changed = true
    return { ...record, selected: flag }
  })
  return changed ? writeStatePath(state, rowsPath, next) : state
}

function isWritablePath(path: string): boolean {
  const segments = path.split('/').filter(Boolean)
  return (
    path.startsWith('/') &&
    segments.length > 0 &&
    !segments.some((segment) => UNSAFE_PATH_SEGMENTS.has(segment))
  )
}

/** In-flight `target` runs, one per target path. A second run to the same target aborts the first. */
const targetRuns = new Map<string, AbortController>()

type StateUpdater = (updater: (prev: Record<string, unknown>) => Record<string, unknown>) => void

/** Targeted calls share this count so one finishing does not clear "running" while another is still out. */
let targetedInflight = 0
/** An error from an earlier call in the same burst, kept when a later targeted call succeeds. */
let targetedError = ''

function beginTargetedRun(setState: StateUpdater, endpoint: string) {
  targetedInflight += 1
  setState((prev) => {
    const run = asRecord(prev.run)
    if (run.status === 'error' && typeof run.error === 'string' && run.error) {
      targetedError = run.error
    }
    return {
      ...prev,
      run: { ...RUN_IDLE, ...run, status: 'running', endpoint, error: '' },
    }
  })
}

/** Sets `/run/status` when the last targeted call settles. Earlier calls only drop the count. */
function endTargetedRun(
  setState: StateUpdater,
  endpoint: string,
  status: 'done' | 'error' | 'cancelled',
  error = ''
) {
  if (status === 'error' && error) targetedError = error
  targetedInflight = Math.max(0, targetedInflight - 1)
  if (targetedInflight > 0) return
  const sticky = targetedError
  targetedError = ''
  setState((prev) => ({
    ...prev,
    run: {
      ...RUN_IDLE,
      ...asRecord(prev.run),
      status: sticky ? 'error' : status,
      endpoint,
      error: sticky || error,
    },
  }))
}

/**
 * Runs an endpoint and writes its output to `target` on success.
 * `/run/status` stays "running" until every targeted call has settled. Failures set `/run/error`.
 */
async function runIntoTarget(
  endpoint: WorkflowEndpoint,
  inputs: Record<string, unknown>,
  target: string,
  setState: StateUpdater,
  append?: string | null
): Promise<void> {
  if (!isWritablePath(target)) {
    setState((prev) => ({
      ...prev,
      run: { ...RUN_IDLE, status: 'error', error: `Invalid target path: ${target}` },
    }))
    return
  }

  targetRuns.get(target)?.abort()
  const controller = new AbortController()
  targetRuns.set(target, controller)
  beginTargetedRun(setState, endpoint.name)
  const result = await runEndpoint(endpoint, inputs, controller.signal, (run) => {
    if (targetRuns.get(target) !== controller) return
    setState((prev) => {
      const withRun = { ...prev, run }
      const live = run.live.value
      if (run.status === 'running' && live !== null && typeof live === 'object') {
        return writeStatePath(withRun, target, live)
      }
      return withRun
    })
  })
  if (targetRuns.get(target) !== controller) {
    targetedInflight = Math.max(0, targetedInflight - 1)
    return
  }
  targetRuns.delete(target)

  if (result.status === 'done') {
    setState((prev) => {
      if (append) {
        const previous = asRecord(readStatePath(prev, target))
        const next = asRecord(result.output)
        const previousRows = previous[append]
        const nextRows = next[append]
        if (Array.isArray(previousRows) && Array.isArray(nextRows)) {
          return writeStatePath(prev, target, { ...next, [append]: [...previousRows, ...nextRows] })
        }
      }
      return writeStatePath(prev, target, result.output)
    })
    endTargetedRun(setState, endpoint.name, 'done')
    return
  }
  if (result.status === 'cancelled') endTargetedRun(setState, endpoint.name, 'cancelled')
  else endTargetedRun(setState, endpoint.name, 'error', result.error)
}

export const auroraActions: Actions<typeof auroraCatalog> = {
  runEndpoint: async (params, setState, state) => {
    const endpoints = readWorkflowEndpoints(asRecord(state.config).endpoints)
    const endpoint = endpoints.find((item) => item.name === params?.endpoint) ?? endpoints[0]
    if (!endpoint) {
      setState((prev) => ({
        ...prev,
        run: { ...RUN_IDLE, status: 'error', error: 'No endpoint is set up. Paste a curl first.' },
      }))
      return
    }

    const inputs = { ...formInputs(state.form), ...asRecord(params?.input) }
    if (params?.target) {
      await runIntoTarget(endpoint, inputs, params.target, setState, params.append)
      return
    }

    activeRun?.abort()
    const controller = new AbortController()
    activeRun = controller
    setState((prev) => ({
      ...prev,
      run: { ...RUN_IDLE, status: 'running', endpoint: endpoint.name },
    }))

    const result = await runEndpoint(
      endpoint,
      inputs,
      controller.signal,
      (run) => {
        if (activeRun === controller) setState((prev) => ({ ...prev, run }))
      },
      params?.async === true
    )
    // A newer run, a stop, or a reset has taken over /run; its own updates own it now.
    if (activeRun !== controller) return
    activeRun = null
    setState((prev) => ({ ...prev, run: result }))
  },

  stopRun: async (_params, setState) => {
    const current = activeRun
    activeRun = null
    current?.abort()
    for (const controller of targetRuns.values()) controller.abort()
    if (!current && targetRuns.size === 0) return
    setState((prev) => ({ ...prev, run: { ...asRecord(prev.run), status: 'cancelled' } }))
  },

  resetRun: async (_params, setState) => {
    activeRun?.abort()
    activeRun = null
    for (const controller of targetRuns.values()) controller.abort()
    setState((prev) => ({ ...prev, run: RUN_IDLE }))
  },

  /**
   * Reads `from` (a state path — often `{"$item": ""}` resolved by json-render) and writes that value to `to`.
   * Use this to put a repeat row into `/selection/<name>` for a detail drawer.
   */
  copyState: async (params, setState, state) => {
    const from = typeof params?.from === 'string' ? params.from : ''
    const to = typeof params?.to === 'string' ? params.to : ''
    if (!from.startsWith('/') || !isWritablePath(to)) return
    const value = readStatePath(state, from)
    setState((prev) => writeStatePath(prev, to, value))
  },

  saveRow: async (params, setState) => {
    const path = params?.statePath ?? ''
    if (!isWritablePath(path)) return
    const key = params?.key || 'id'
    const value = asRecord(params?.value)
    setState((prev) => {
      const current = readStatePath(prev, path)
      const rows = Array.isArray(current) ? current : []
      const index =
        value[key] === undefined ? -1 : rows.findIndex((row) => asRecord(row)[key] === value[key])
      const next =
        index < 0
          ? [...rows, value]
          : rows.map((row, i) => (i === index ? { ...asRecord(row), ...value } : row))
      return writeStatePath(prev, path, next)
    })
  },

  removeRow: async (params, setState) => {
    const path = params?.statePath ?? ''
    if (!isWritablePath(path)) return
    const key = params?.key || 'id'
    setState((prev) => {
      const current = readStatePath(prev, path)
      if (!Array.isArray(current)) return prev
      return writeStatePath(
        prev,
        path,
        current.filter((row) => asRecord(row)[key] !== params?.id)
      )
    })
  },

  /**
   * Shows the loading skeleton, then marks the run done. The list stays as it is, so Refresh
   * on a local todo list reloads the view without throwing away creates, edits, or deletes.
   */
  reload: async (_params, setState) => {
    setState((prev) => ({
      ...prev,
      run: { ...RUN_IDLE, status: 'running', endpoint: 'list', error: '' },
    }))
    await new Promise((resolve) => setTimeout(resolve, 400))
    setState((prev) => ({
      ...prev,
      run: { ...RUN_IDLE, status: 'done', endpoint: 'list', error: '' },
    }))
  },

  exportCsv: async (params, _setState, state) => {
    const source = params?.source ?? ''
    const format =
      params?.format === 'csv' || params?.format === 'markdown' ? params.format : undefined
    const downloadable = downloadableOf(readStatePath(state, source), format)
    if (!downloadable) return
    downloadValue(source.split('/').filter(Boolean).pop() ?? 'export', downloadable)
  },

  toggleSelectedId: async (params, setState, state) => {
    const path = params?.statePath ?? ''
    const raw = params?.id
    // json-render resolves `{ $item: "id" }` in action params to a state path, not the field value.
    const id = typeof raw === 'string' && raw.startsWith('/') ? readStatePath(state, raw) : raw
    if (!isWritablePath(path) || (typeof id !== 'string' && typeof id !== 'number')) return
    const key = String(id)
    const rowsPath = typeof params?.rowsPath === 'string' ? params.rowsPath : ''
    setState((prev) => {
      const current = readStatePath(prev, path)
      const ids = Array.isArray(current) ? current.map(String) : []
      const next = ids.includes(key) ? ids.filter((entry) => entry !== key) : [...ids, key]
      const withIds = writeStatePath(prev, path, next)
      return rowsPath && isWritablePath(rowsPath)
        ? markSelectedRows(withIds, rowsPath, next)
        : withIds
    })
  },

  syncSelectedRows: async (params, setState, state) => {
    const rowsPath = typeof params?.rowsPath === 'string' ? params.rowsPath : ''
    const idsPath = typeof params?.idsPath === 'string' ? params.idsPath : ''
    if (!isWritablePath(rowsPath) || !idsPath.startsWith('/')) return
    const current = readStatePath(state, idsPath)
    const ids = Array.isArray(current) ? current.map(String) : []
    setState((prev) => markSelectedRows(prev, rowsPath, ids))
  },

  dropLastChatAssistant: async (_params, setState, state) => {
    const active = readStatePath(state, '/ui/activeConversation')
    if (typeof active !== 'string' || !active) return
    const messages = readStatePath(state, '/ui/messages')
    if (!Array.isArray(messages)) return
    let last = -1
    for (let index = messages.length - 1; index >= 0; index--) {
      const row = asRecord(messages[index])
      if (row.conversationId === active && row.role === 'assistant') {
        last = index
        break
      }
    }
    if (last < 0) return
    setState((prev) =>
      writeStatePath(
        prev,
        '/ui/messages',
        messages.filter((_, index) => index !== last)
      )
    )
  },

  appendChatAssistantMessage: async (params, setState, state) => {
    const active = readStatePath(state, '/ui/activeConversation')
    if (typeof active !== 'string' || !active) return
    const raw = readStatePath(state, '/data/result/content')
    const content = typeof raw === 'string' ? raw : ''
    const text =
      params?.citations === true
        ? String(auroraComputedFunctions.replyBody({ value: content }) ?? '')
        : content
    if (!text.trim()) return
    const sender = typeof params?.sender === 'string' && params.sender ? params.sender : 'Assistant'
    setState((prev) => {
      const messages = readStatePath(prev, '/ui/messages')
      const rows = Array.isArray(messages) ? messages : []
      return writeStatePath(prev, '/ui/messages', [
        ...rows,
        {
          id: generateId(),
          conversationId: active,
          role: 'assistant',
          sender,
          text,
        },
      ])
    })
  },

  appendChatUserMessage: async (_params, setState, state) => {
    const active = readStatePath(state, '/ui/activeConversation')
    if (typeof active !== 'string' || !active) return
    const draft = readStatePath(state, '/ui/draft')
    const text = typeof draft === 'string' ? draft.trim() : ''
    const files = readStatePath(state, '/form/files')
    const names = Array.isArray(files)
      ? files.flatMap((file) => {
          const name = asRecord(file).name
          return typeof name === 'string' && name ? [name] : []
        })
      : []
    const body = [text, names.length > 0 ? names.join(', ') : ''].filter(Boolean).join('\n')
    if (!body) return
    setState((prev) => {
      const messages = readStatePath(prev, '/ui/messages')
      const rows = Array.isArray(messages) ? messages : []
      const withMessage = writeStatePath(prev, '/ui/messages', [
        ...rows,
        {
          id: generateId(),
          conversationId: active,
          role: 'user',
          sender: 'You',
          text: body,
        },
      ])
      return text ? withMessage : writeStatePath(withMessage, '/ui/draft', body)
    })
  },

  renameChat: async (params, setState, state) => {
    const active = readStatePath(state, '/ui/activeConversation')
    const draft = params?.name ?? readStatePath(state, '/ui/renameDraft')
    const name = typeof draft === 'string' ? draft.trim().slice(0, 40) : ''
    if (typeof active !== 'string' || !active || !name) return
    const rows = readStatePath(state, '/ui/conversations')
    if (!Array.isArray(rows)) return
    setState((prev) => {
      const renamed = writeStatePath(
        prev,
        '/ui/conversations',
        rows.map((row) => {
          const record = asRecord(row)
          return record.id === active ? { ...record, name } : row
        })
      )
      return writeStatePath(writeStatePath(renamed, '/ui/renameOpen', false), '/ui/renameDraft', '')
    })
  },

  toggleChatPin: async (_params, setState, state) => {
    const active = readStatePath(state, '/ui/activeConversation')
    if (typeof active !== 'string' || !active) return
    const rows = readStatePath(state, '/ui/conversations')
    if (!Array.isArray(rows)) return
    const next = rows.map((row) => {
      const record = asRecord(row)
      return record.id === active ? { ...record, pinned: record.pinned !== true } : row
    })
    next.sort(
      (left, right) =>
        Number(asRecord(right).pinned === true) - Number(asRecord(left).pinned === true)
    )
    setState((prev) => writeStatePath(prev, '/ui/conversations', next))
  },

  updateChatPreview: async (params, setState, state) => {
    const active = readStatePath(state, '/ui/activeConversation')
    if (typeof active !== 'string' || !active) return
    const rows = readStatePath(state, '/ui/conversations')
    if (!Array.isArray(rows)) return
    const lastMessage =
      typeof params?.lastMessage === 'string'
        ? params.lastMessage.trim()
        : String(params?.lastMessage ?? '').trim()
    const placeholder =
      typeof params?.newChatLabel === 'string' && params.newChatLabel
        ? params.newChatLabel
        : 'New chat'
    setState((prev) =>
      writeStatePath(
        prev,
        '/ui/conversations',
        rows.map((row) => {
          const record = asRecord(row)
          if (record.id !== active) return row
          const name = typeof record.name === 'string' ? record.name : ''
          const rename =
            params?.rename === true && (!name || name === placeholder) && lastMessage.length > 0
          return {
            ...record,
            name: rename ? lastMessage.slice(0, 40) : name,
            last_message: lastMessage.slice(0, 80),
          }
        })
      )
    )
  },

  startChatConversation: async (params, setState) => {
    const id = generateId()
    const newChatLabel =
      typeof params?.newChatLabel === 'string' && params.newChatLabel
        ? params.newChatLabel
        : 'New chat'
    const assistantName =
      typeof params?.assistantName === 'string' && params.assistantName
        ? params.assistantName
        : 'Assistant'
    const welcome = typeof params?.welcome === 'string' ? params.welcome.trim() : ''
    setState((prev) => {
      const conversations = readStatePath(prev, '/ui/conversations')
      const conversationRows = Array.isArray(conversations) ? conversations : []
      let next = writeStatePath(prev, '/ui/activeConversation', id)
      next = writeStatePath(next, '/ui/conversations', [
        ...conversationRows,
        {
          id,
          name: newChatLabel,
          subtitle: 'Today',
          last_message: '',
          group: 'Today',
        },
      ])
      if (welcome) {
        const messages = readStatePath(next, '/ui/messages')
        const messageRows = Array.isArray(messages) ? messages : []
        next = writeStatePath(next, '/ui/messages', [
          ...messageRows,
          {
            id: generateId(),
            conversationId: id,
            role: 'assistant',
            sender: assistantName,
            text: welcome,
          },
        ])
      }
      next = writeStatePath(next, '/form/files', [])
      return writeStatePath(next, '/ui/draft', '')
    })
  },
}
