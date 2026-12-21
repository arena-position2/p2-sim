'use client'

import { useState } from 'react'
import { Check, Copy, KeyRound } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  itemsOf,
  Pill,
  pick,
  rec,
  text,
} from '../shared'

export default function EnvVarList({ props, emit }: AtomProps<'env_var_list'>) {
  const raw = rec(props)
  const title = pick(raw, 'title', 'heading') || 'Environment Variables'
  const variables = itemsOf(raw, 'variables', 'items')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const copyText = async (value: string, id: string) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(id)
      emit('press')
      window.setTimeout(() => setCopiedKey((prev) => (prev === id ? null : prev)), 1600)
    } catch {
      // Clipboard may be unavailable.
    }
  }

  const handleCopyAll = () => {
    const lines = variables
      .map((v) => {
        const key = pick(v, 'key', 'name', 'label')
        if (!key) return ''
        const def = text(v.default ?? v.value)
        return `${key}=${def}`
      })
      .filter(Boolean)
      .join('\n')
    if (lines) void copyText(lines, '__all__')
  }

  return (
    <AtomCard
      title={
        <span className='inline-flex items-center gap-2'>
          <KeyRound className='size-4 shrink-0 text-[var(--aurora-accent)]' />
          <span className='truncate'>{title}</span>
        </span>
      }
      actions={
        variables.length > 0 ? (
          <div className='flex items-center gap-2'>
            <Pill tone='neutral'>{variables.length}</Pill>
            <button
              type='button'
              onClick={handleCopyAll}
              className='inline-flex items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-medium text-[12px] text-[var(--aurora-text2)] transition-colors hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              {copiedKey === '__all__' ? (
                <Check className='size-3.5 text-[var(--aurora-done)]' />
              ) : (
                <Copy className='size-3.5' />
              )}
              {copiedKey === '__all__' ? 'Copied .env' : 'Copy .env'}
            </button>
          </div>
        ) : undefined
      }
    >
      {variables.length === 0 ? (
        <EmptyNote>No environment variables configured.</EmptyNote>
      ) : (
        <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
          <table className='w-full border-collapse text-left text-[13px]'>
            <thead>
              <tr className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
                <th className='px-3 py-2.5'>Variable</th>
                <th className='px-3 py-2.5'>Description</th>
                <th className='px-3 py-2.5'>Default</th>
                <th className='px-3 py-2.5'>Status</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-[var(--aurora-line)]'>
              {variables.map((v, index) => {
                const key = pick(v, 'key', 'name', 'label') || `VAR_${index + 1}`
                const desc = pick(v, 'description', 'summary')
                const defVal = text(v.default ?? v.value)
                const required = bool(v.required)
                const rowId = `row-${index}`
                return (
                  <tr key={index} className='transition-colors hover:bg-[var(--aurora-glass2)]/60'>
                    <td className='whitespace-nowrap px-3 py-2.5 align-top'>
                      <button
                        type='button'
                        onClick={() => void copyText(key, rowId)}
                        title={`Copy ${key}`}
                        className='inline-flex items-center gap-1.5 rounded-md font-mono font-semibold text-[12px] text-[var(--aurora-accent)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                      >
                        <span>{key}</span>
                        {copiedKey === rowId ? (
                          <Check className='size-3 text-[var(--aurora-done)]' />
                        ) : (
                          <Copy className='size-3 opacity-45' />
                        )}
                      </button>
                    </td>
                    <td className='min-w-[160px] px-3 py-2.5 align-top text-[var(--aurora-text2)]'>
                      {desc || '—'}
                    </td>
                    <td className='whitespace-nowrap px-3 py-2.5 align-top'>
                      {defVal ? (
                        <code className='rounded bg-[var(--aurora-inset)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--aurora-text)]'>
                          {defVal}
                        </code>
                      ) : (
                        <span className='text-[var(--aurora-text3)]'>—</span>
                      )}
                    </td>
                    <td className='whitespace-nowrap px-3 py-2.5 align-top'>
                      <Pill tone={required ? 'error' : 'neutral'}>
                        {required ? 'required' : 'optional'}
                      </Pill>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </AtomCard>
  )
}
