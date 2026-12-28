'use client'

import { Check, Loader } from '@sim/emcn/icons'
import {
  getToolDisplayTitle,
  getToolStatusDisplayTitle,
} from '@/lib/mothership/tools/display'

export interface HarnessActivityItem {
  id: string
  toolName: string
  args?: Record<string, unknown>
  status: 'running' | 'success' | 'error'
  result?: string
}

interface HarnessActivityProps {
  thinking?: string | null
  items: HarnessActivityItem[]
}

export function HarnessActivity({ thinking, items }: HarnessActivityProps) {
  if (!thinking?.trim() && items.length === 0) return null

  return (
    <div className='flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-5)] p-4'>
      {thinking?.trim() ? (
        <p className='whitespace-pre-wrap text-[var(--text-muted)] text-caption'>{thinking}</p>
      ) : null}
      {items.map((item) => {
        const title = getToolStatusDisplayTitle(
          getToolDisplayTitle(item.toolName, item.args),
          item.status === 'running' ? 'executing' : item.status,
          item.toolName
        )
        return (
          <div key={item.id} className='flex flex-col gap-1'>
            <div className='flex items-center gap-2 text-[var(--text-primary)] text-caption'>
              {item.status === 'running' ? (
                <Loader className='size-3.5 shrink-0 animate-spin text-[var(--brand-blue)]' />
              ) : (
                <Check
                  className={
                    item.status === 'error'
                      ? 'size-3.5 shrink-0 text-[var(--text-error)]'
                      : 'size-3.5 shrink-0 text-[var(--brand-blue)]'
                  }
                />
              )}
              <span>{title}</span>
            </div>
            {item.result ? (
              <pre className='ml-5 max-h-24 overflow-auto whitespace-pre-wrap break-all font-mono text-[var(--text-muted)] text-caption'>
                {item.result}
              </pre>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
