'use client'

import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  list,
  optNum,
  pick,
  Rich,
  records,
  seriesColor,
  text,
} from '../shared'

export default function LlmComparisonTable({ props }: AtomProps<'llm_comparison_table'>) {
  const prompt = text(props.prompt)
  const title = text(props.title)
  const models = records(props.models).slice(0, 20)

  if (!models.length) {
    return (
      <AtomCard title={title || 'Model Comparison'}>
        <EmptyNote>No models provided for comparison.</EmptyNote>
      </AtomCard>
    )
  }

  const hasOutputs = models.some((m) => Boolean(text(m.output)))
  const anyMeta = models.some(
    (m) => m.latency_ms !== undefined || m.cost_usd !== undefined || m.tokens !== undefined
  )
  const showMeta =
    props.show_meta === undefined || props.show_meta === null
      ? anyMeta
      : bool(props.show_meta, false)

  if (hasOutputs) {
    return (
      <AtomCard title={title || undefined} bodyClassName='flex flex-col gap-3'>
        {prompt ? (
          <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3.5 py-2.5 font-mono text-[12px] text-[var(--aurora-text2)]'>
            <span className='font-semibold text-[var(--aurora-text)]'>Prompt: </span>
            {prompt}
          </div>
        ) : null}
        <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
          <table className='w-full min-w-[480px] border-collapse text-left'>
            <thead>
              <tr className='bg-[var(--aurora-glass2)]'>
                {models.map((m, idx) => {
                  const accent = seriesColor(idx)
                  const name = pick(m, 'name', 'model', 'label') || `Model ${idx + 1}`
                  return (
                    <th
                      key={`${name}-${idx}`}
                      className='border-b-2 px-3.5 py-2.5 font-bold text-[13px]'
                      style={{ borderBottomColor: accent, color: accent }}
                    >
                      {name}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              <tr>
                {models.map((m, idx) => (
                  <td
                    key={`out-${idx}`}
                    className='border-[var(--aurora-line)] border-r px-3.5 py-3 align-top text-[13px] text-[var(--aurora-text)] leading-relaxed last:border-r-0'
                  >
                    <Rich value={text(m.output)} className='text-[13px] leading-relaxed' />
                  </td>
                ))}
              </tr>
              {showMeta ? (
                <tr className='border-[var(--aurora-line)] border-t bg-[var(--aurora-glass2)]'>
                  {models.map((m, idx) => {
                    const latency = optNum(m.latency_ms)
                    const tokens = optNum(m.tokens)
                    const cost = optNum(m.cost_usd)
                    const parts: string[] = []
                    if (latency !== undefined) {
                      parts.push(`${Number.isInteger(latency) ? latency : latency.toFixed(1)} ms`)
                    }
                    if (tokens !== undefined) {
                      parts.push(`${Number.isInteger(tokens) ? tokens : tokens.toFixed(1)} tok`)
                    }
                    if (cost !== undefined) {
                      parts.push(`$${cost.toFixed(4)}`)
                    }
                    return (
                      <td
                        key={`meta-${idx}`}
                        className='border-[var(--aurora-line)] border-r px-3.5 py-2 font-mono text-[11px] text-[var(--aurora-text3)] last:border-r-0'
                      >
                        {parts.join(' · ') || '—'}
                      </td>
                    )
                  })}
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </AtomCard>
    )
  }

  return (
    <AtomCard title={title || 'Model Comparison'} bodyClassName='flex flex-col gap-3'>
      {prompt ? (
        <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-3.5 py-2.5 font-mono text-[12px] text-[var(--aurora-text2)]'>
          <span className='font-semibold text-[var(--aurora-text)]'>Prompt: </span>
          {prompt}
        </div>
      ) : null}
      <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
        <table className='w-full min-w-[480px] border-collapse text-left text-[13px]'>
          <thead>
            <tr className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
              <th className='px-3.5 py-2.5'>Model</th>
              <th className='px-3.5 py-2.5'>Context</th>
              <th className='px-3.5 py-2.5'>Params</th>
              <th className='px-3.5 py-2.5'>$/1M Tokens</th>
              <th className='px-3.5 py-2.5'>Strengths</th>
              <th className='px-3.5 py-2.5'>Weaknesses</th>
            </tr>
          </thead>
          <tbody>
            {models.map((m, idx) => {
              const name = pick(m, 'name', 'model', 'label') || `Model ${idx + 1}`
              const context = pick(m, 'context_window', 'context') || '—'
              const params = text(m.params, '—')
              const price = text(m.price_per_1m_tokens, '—')
              const strengths = list(m.strengths)
                .map((s) => text(s))
                .filter(Boolean)
                .join(', ')
              const weaknesses = list(m.weaknesses)
                .map((s) => text(s))
                .filter(Boolean)
                .join(', ')
              return (
                <tr
                  key={`${name}-${idx}`}
                  className='border-[var(--aurora-line)] border-b last:border-b-0 odd:bg-transparent even:bg-[var(--aurora-glass2)]/50'
                >
                  <td className='px-3.5 py-2.5 font-semibold text-[var(--aurora-text)]'>{name}</td>
                  <td className='px-3.5 py-2.5 font-mono text-[12px] text-[var(--aurora-text2)]'>
                    {context}
                  </td>
                  <td className='px-3.5 py-2.5 font-mono text-[12px] text-[var(--aurora-text2)]'>
                    {params}
                  </td>
                  <td className='px-3.5 py-2.5 font-mono text-[12px] text-[var(--aurora-text2)]'>
                    {price}
                  </td>
                  <td className='px-3.5 py-2.5 text-[12px] text-[var(--aurora-done)]'>
                    {strengths || '—'}
                  </td>
                  <td className='px-3.5 py-2.5 text-[12px] text-[var(--aurora-bad-text)]'>
                    {weaknesses || '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </AtomCard>
  )
}
