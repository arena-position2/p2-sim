'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { AtomCard, type AtomProps, bool, clamp, color, num, text } from '../shared'

const RATIOS = {
  minor_second: { value: 1.067, name: 'Minor second' },
  major_second: { value: 1.125, name: 'Major second' },
  minor_third: { value: 1.2, name: 'Minor third' },
  major_third: { value: 1.25, name: 'Major third' },
  perfect_fourth: { value: 1.333, name: 'Perfect fourth' },
  augmented_fourth: { value: Math.SQRT2, name: 'Augmented fourth' },
  perfect_fifth: { value: 1.5, name: 'Perfect fifth' },
  golden: { value: 1.618, name: 'Golden ratio' },
} as const

type RatioKey = keyof typeof RATIOS

const VOICE_FONT: Record<string, string> = {
  display: 'var(--font-sans, system-ui, -apple-system, sans-serif)',
  serif: "Georgia, Cambria, 'Times New Roman', serif",
  mono: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
}

function powStep(ratio: number, n: number): number {
  let v = 1
  if (n >= 0) {
    for (let i = 0; i < n; i += 1) v *= ratio
  } else {
    for (let i = 0; i < -n; i += 1) v /= ratio
  }
  return v
}

function isRatioKey(value: string): value is RatioKey {
  return Object.hasOwn(RATIOS, value)
}

export default function TypeScale({ props }: AtomProps<'type_scale'>) {
  const base = Math.round(clamp(num(props.base, 16), 10, 32))
  const rawRatio = text(props.ratio, 'major_third').toLowerCase()
  const ratioKey: RatioKey = isRatioKey(rawRatio) ? rawRatio : 'major_third'
  const ratioEntry = RATIOS[ratioKey]
  const stepsUp = Math.round(clamp(num(props.steps_up, 6), 1, 8))
  const stepsDown = Math.round(clamp(num(props.steps_down, 2), 0, 3))
  const sample = text(props.sample, 'The quick brown fox').slice(0, 80)
  const voiceKey = text(props.voice, 'display').toLowerCase()
  const fontFamily = VOICE_FONT[voiceKey] ?? VOICE_FONT.display
  const isDarkSurface = text(props.theme, 'light').toLowerCase() === 'dark'
  const accent = color(props.accent, 'var(--aurora-accent)')
  const showCode = bool(props.show_code, true)

  const [copied, setCopied] = useState(false)

  const maxPx = base * powStep(ratioEntry.value, stepsUp)
  const steps: Array<{ n: number; px: number; pxStr: string; remStr: string; pct: number }> = []
  for (let n = stepsUp; n >= -stepsDown; n -= 1) {
    const px = base * powStep(ratioEntry.value, n)
    steps.push({
      n,
      px,
      pxStr: px.toFixed(2),
      remStr: (px / base).toFixed(3),
      pct: Math.round((px / maxPx) * 100),
    })
  }

  const cssVars = `:root {\n${steps
    .map(
      (step) =>
        `  --step-${step.n < 0 ? `n${-step.n}` : step.n}: ${step.remStr}rem; /* ${step.pxStr}px */`
    )
    .join('\n')}\n}`

  const handleCopy = () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return
    navigator.clipboard
      .writeText(cssVars)
      .then(() => {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1600)
      })
      .catch(() => undefined)
  }

  return (
    <AtomCard
      eyebrow='Type scale'
      title={
        <span style={{ fontFamily }}>
          {ratioEntry.name} <span style={{ color: accent }}>{ratioEntry.value}</span>
        </span>
      }
      subtitle={`base ${base}px · ${stepsUp + stepsDown + 1} steps`}
      className={isDarkSurface ? '!bg-[#0f172a] !text-slate-100 !border-slate-700/80' : undefined}
      bodyClassName='flex flex-col gap-3'
    >
      <div
        className={`divide-y ${isDarkSurface ? 'divide-slate-800' : 'divide-[var(--aurora-line)]'}`}
      >
        {steps.map((step) => {
          const displayPx = clamp(step.px, 10, 72)
          return (
            <div
              key={step.n}
              className='grid grid-cols-[44px_minmax(0,1fr)_124px] items-baseline gap-3 py-2'
            >
              <div
                className='font-mono font-semibold text-[11px]'
                style={{
                  color: step.n === 0 ? accent : isDarkSurface ? '#94a3b8' : 'var(--aurora-text3)',
                }}
              >
                {step.n > 0 ? `+${step.n}` : step.n}
              </div>
              <div
                className='min-w-0 truncate leading-[1.1]'
                style={{
                  fontFamily,
                  fontSize: `${displayPx.toFixed(2)}px`,
                  fontWeight: step.n > 2 ? 800 : step.n > 0 ? 600 : 400,
                  color: isDarkSurface ? '#f8fafc' : 'var(--aurora-text)',
                }}
              >
                {sample}
              </div>
              <div className='text-right font-mono text-[11px]'>
                <div className={isDarkSurface ? 'text-slate-300' : 'text-[var(--aurora-text2)]'}>
                  {step.pxStr}px <span className='opacity-40'>/</span> {step.remStr}rem
                </div>
                <div
                  className={`mt-1 h-[3px] w-full overflow-hidden rounded-full ${
                    isDarkSurface ? 'bg-slate-800' : 'bg-[var(--aurora-track)]'
                  }`}
                >
                  <div
                    className='h-full rounded-full'
                    style={{ width: `${step.pct}%`, background: accent }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {showCode ? (
        <div className='min-w-0'>
          <div className='mb-1.5 flex items-center justify-between gap-2'>
            <span className='font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
              CSS Custom Properties
            </span>
            <button
              type='button'
              onClick={handleCopy}
              aria-label='Copy CSS custom properties'
              className='inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-[11px] text-[var(--aurora-text3)] transition-colors hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              {copied ? <Check className='size-3' /> : <Copy className='size-3' />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre
            className={`m-0 overflow-x-auto rounded-xl border p-3 font-mono text-[11px] leading-relaxed ${
              isDarkSurface
                ? 'border-slate-800 bg-slate-950/70 text-slate-200'
                : 'border-[var(--aurora-line)] bg-[var(--aurora-inset)] text-[var(--aurora-text)]'
            }`}
          >
            {cssVars}
          </pre>
        </div>
      ) : null}
    </AtomCard>
  )
}
