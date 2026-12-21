'use client'

import { ArrowDown, ArrowRight } from 'lucide-react'
import { type AtomProps, color, list, MediaImage, pick, Rich, rec, records, text } from '../shared'

export default function LinkedinPostImage({ props }: AtomProps<'linkedin_post_image'>) {
  const mode = text(props.mode, 'conviction_card').trim().toLowerCase()
  const accent = color(props.accent, '#7c3aed')
  const caption = text(props.caption)

  const renderCanvas = () => {
    if (mode === 'stat_card') {
      const value = text(props.value, '—')
      const label = pick(props, 'label', 'title')
      const attribution = pick(props, 'attribution', 'caption')
      return (
        <div className='relative flex aspect-[1.91/1] w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#0f172a] px-6 py-8 text-center sm:px-12'>
          <div
            className='absolute inset-x-0 bottom-0 h-1'
            style={{ background: `linear-gradient(90deg, ${accent}, #3b82f6)` }}
          />
          <div
            className='max-w-full truncate font-black text-[clamp(2.25rem,6vw,4rem)] leading-none tracking-tight'
            style={{ color: accent }}
          >
            {value}
          </div>
          {label ? (
            <div className='mt-3 max-w-[85%] font-semibold text-[clamp(0.95rem,2vw,1.25rem)] text-slate-100'>
              {label}
            </div>
          ) : null}
          {attribution ? (
            <div className='mt-4 font-mono text-[12px] text-slate-400 tracking-[0.06em]'>
              {attribution}
            </div>
          ) : null}
        </div>
      )
    }

    if (mode === 'carousel_slide') {
      const title = pick(props, 'title', 'label')
      const body = pick(props, 'body', 'quote')
      const attribution = pick(props, 'attribution', 'caption')
      return (
        <div className='relative flex aspect-[1.91/1] w-full flex-col justify-center overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-6 py-8 sm:px-12'>
          <div
            className='absolute inset-x-0 top-0 h-1.5'
            style={{ background: `linear-gradient(90deg, ${accent}, #3b82f6)` }}
          />
          {title ? (
            <h3 className='font-bold text-[clamp(1.15rem,2.6vw,1.75rem)] text-[var(--aurora-text)] leading-snug tracking-tight'>
              {title}
            </h3>
          ) : null}
          {body ? (
            <Rich value={body} className='mt-3 text-[14px] text-[var(--aurora-text2)]' />
          ) : null}
          {attribution ? (
            <div className='mt-4 font-mono text-[12px]' style={{ color: accent }}>
              {attribution}
            </div>
          ) : null}
        </div>
      )
    }

    if (mode === 'split_screenshot') {
      const left = rec(props.left)
      const right = rec(props.right)
      const renderPanel = (side: Record<string, unknown>, idx: number) => {
        const lbl = text(side.label)
        const url = side.url
        return (
          <div
            key={idx}
            className={`flex min-w-0 flex-1 flex-col overflow-hidden ${idx === 0 ? 'border-[var(--aurora-line)] border-r' : ''}`}
          >
            {lbl ? (
              <div className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] px-3 py-1.5 font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
                {lbl}
              </div>
            ) : null}
            <div className='relative flex min-h-0 flex-1 items-center justify-center bg-[var(--aurora-inset)]'>
              {url ? (
                <MediaImage src={url} alt={lbl || 'Screenshot'} className='size-full object-top' />
              ) : (
                <span className='text-[12px] text-[var(--aurora-text3)]'>Screenshot</span>
              )}
            </div>
          </div>
        )
      }
      return (
        <div className='flex aspect-[1.91/1] w-full flex-col overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-card)]'>
          <div className='flex min-h-0 flex-1 overflow-hidden'>
            {renderPanel(left, 0)}
            {renderPanel(right, 1)}
          </div>
          {caption ? (
            <div className='border-[var(--aurora-line)] border-t bg-[var(--aurora-glass2)] px-4 py-2 text-center text-[12px] text-[var(--aurora-text2)]'>
              {caption}
            </div>
          ) : null}
        </div>
      )
    }

    if (mode === 'architecture_diagram') {
      const inputs = records(props.inputs)
      const runtime = text(props.runtime, 'Runtime')
      const outputs = records(props.outputs)
      return (
        <div className='flex aspect-[1.91/1] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-card)] p-5 sm:p-8'>
          <div className='flex flex-wrap justify-center gap-2'>
            {inputs.map((item, idx) => (
              <div
                key={idx}
                className='rounded-lg border border-[var(--aurora-c2)]/40 bg-[var(--aurora-running-bg)] px-3 py-1.5 font-semibold text-[12px] text-[var(--aurora-running-text)]'
              >
                {pick(item, 'label', 'name', 'title')}
              </div>
            ))}
          </div>
          <ArrowDown aria-hidden className='size-4 text-[var(--aurora-text3)]' />
          <div
            className='rounded-xl px-5 py-2.5 text-center font-bold text-[14px] text-white shadow-sm'
            style={{ background: accent }}
          >
            {runtime}
          </div>
          <ArrowDown aria-hidden className='size-4 text-[var(--aurora-text3)]' />
          <div className='flex flex-wrap justify-center gap-2'>
            {outputs.map((item, idx) => (
              <div
                key={idx}
                className='rounded-lg border border-[var(--aurora-done)]/40 bg-[var(--aurora-done-bg)] px-3 py-1.5 font-semibold text-[12px] text-[var(--aurora-done)]'
              >
                {pick(item, 'label', 'name', 'title')}
              </div>
            ))}
          </div>
          {caption ? (
            <div className='mt-2 text-center text-[12px] text-[var(--aurora-text3)] italic'>
              {caption}
            </div>
          ) : null}
        </div>
      )
    }

    if (mode === 'pipeline') {
      const steps = records(props.steps)
      const arrows = list(props.arrows).map((a) => text(a))
      return (
        <div className='flex aspect-[1.91/1] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-card)] p-5 sm:p-8'>
          <div className='flex w-full flex-wrap items-center justify-center gap-2'>
            {steps.map((step, idx) => (
              <div key={idx} className='contents'>
                <div
                  className='min-w-0 flex-1 rounded-xl border-2 bg-[var(--aurora-glass2)] px-3 py-3 text-center'
                  style={{ borderColor: accent }}
                >
                  <div className='truncate font-bold text-[13px] text-[var(--aurora-text)]'>
                    {pick(step, 'label', 'title', 'name')}
                  </div>
                  {text(step.sublabel) ? (
                    <div className='mt-0.5 truncate text-[11px]' style={{ color: accent }}>
                      {text(step.sublabel)}
                    </div>
                  ) : null}
                </div>
                {idx < steps.length - 1 ? (
                  <div className='flex shrink-0 flex-col items-center px-1'>
                    <ArrowRight aria-hidden className='size-4' style={{ color: accent }} />
                    {arrows[idx] ? (
                      <span className='mt-0.5 text-[10px] text-[var(--aurora-text3)]'>
                        {arrows[idx]}
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          {caption ? (
            <div className='mt-3 text-center text-[12px] text-[var(--aurora-text3)] italic'>
              {caption}
            </div>
          ) : null}
        </div>
      )
    }

    const quote = pick(props, 'quote', 'body', 'title')
    const attribution = text(props.attribution)
    return (
      <div className='relative flex aspect-[1.91/1] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#0f172a] px-6 py-8 sm:px-12'>
        <div
          className='absolute inset-x-0 bottom-0 h-1'
          style={{ background: `linear-gradient(90deg, ${accent}, #3b82f6)` }}
        />
        <div className='max-w-[85%] text-center'>
          <div className='font-bold text-[clamp(1.05rem,2.6vw,1.7rem)] text-slate-100 italic leading-[1.4]'>
            {quote ? `“${quote}”` : 'LinkedIn conviction card'}
          </div>
          {attribution ? (
            <div className='mt-4 font-mono text-[12px] tracking-[0.06em]' style={{ color: accent }}>
              {attribution}
            </div>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <figure className='min-w-0'>
      {renderCanvas()}
      <figcaption className='mt-2 text-center text-[11px] text-[var(--aurora-text3)]'>
        LinkedIn post preview · 1.91:1 ratio
      </figcaption>
    </figure>
  )
}
