'use client'

import { Cpu } from 'lucide-react'
import { AtomCard, type AtomProps, num, optNum, Pill, text } from '../shared'

function fmtCount(value: number): string {
  return Math.max(0, Math.round(value)).toLocaleString('en-US')
}

export default function AiBuildTrace({ props }: AtomProps<'ai_build_trace'>) {
  const model = text(props.model, 'gemini')
  const promptTokens = Math.max(0, num(props.prompt_tokens, 0))
  const thinkingTokens = Math.max(0, num(props.thinking_tokens, 0))
  const outputTokens = Math.max(0, num(props.output_tokens, 0))
  const explicitTotal = optNum(props.total_tokens)
  const totalTokens =
    explicitTotal !== undefined && explicitTotal > 0
      ? explicitTotal
      : promptTokens + thinkingTokens + outputTokens

  const pctIn = totalTokens > 0 ? Math.min(100, Math.round((promptTokens / totalTokens) * 100)) : 0
  const pctThink =
    totalTokens > 0 ? Math.min(100 - pctIn, Math.round((thinkingTokens / totalTokens) * 100)) : 0
  const pctOut = totalTokens > 0 ? Math.max(0, 100 - pctIn - pctThink) : 0

  const chips: Array<{ label: string; value: number; color: string }> = [
    { label: 'Prompt', value: promptTokens, color: 'var(--aurora-c1)' },
    ...(thinkingTokens > 0 ? [{ label: 'Thinking', value: thinkingTokens, color: '#a78bfa' }] : []),
    { label: 'Output', value: outputTokens, color: 'var(--aurora-c2)' },
  ]

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      <div className='flex flex-wrap items-center gap-2.5'>
        <span className='flex size-7 shrink-0 items-center justify-center rounded-lg bg-[image:var(--aurora-grad-primary)] text-white'>
          <Cpu className='size-4' aria-hidden />
        </span>
        <div className='min-w-0 flex-1'>
          <div className='truncate font-mono font-semibold text-[13px] text-[var(--aurora-text)]'>
            {model}
          </div>
          <div className='text-[11px] text-[var(--aurora-text3)]'>AI Build Trace</div>
        </div>
        <Pill tone='accent'>{fmtCount(totalTokens)} total tokens</Pill>
      </div>

      {totalTokens > 0 ? (
        <div
          role='img'
          aria-label={`Token breakdown: ${pctIn}% prompt, ${pctThink}% thinking, ${pctOut}% output`}
          className='flex h-2 w-full overflow-hidden rounded-full bg-[var(--aurora-track)]'
        >
          {pctIn > 0 ? (
            <div
              className='h-full'
              style={{ width: `${pctIn}%`, background: 'var(--aurora-c1)' }}
            />
          ) : null}
          {pctThink > 0 ? (
            <div className='h-full' style={{ width: `${pctThink}%`, background: '#a78bfa' }} />
          ) : null}
          {pctOut > 0 ? (
            <div
              className='h-full'
              style={{ width: `${pctOut}%`, background: 'var(--aurora-c2)' }}
            />
          ) : null}
        </div>
      ) : null}

      <div className='flex flex-wrap gap-2'>
        {chips.map((chip) => (
          <div
            key={chip.label}
            className='inline-flex items-center gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1.5 text-[12px]'
          >
            <span
              aria-hidden
              className='size-2 shrink-0 rounded-full'
              style={{ background: chip.color }}
            />
            <span className='text-[var(--aurora-text3)]'>{chip.label}</span>
            <span className='font-mono font-semibold text-[var(--aurora-text)] tabular-nums'>
              {fmtCount(chip.value)}
            </span>
          </div>
        ))}
      </div>
    </AtomCard>
  )
}
