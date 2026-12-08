'use client'

import {
  type AtomProps,
  bool,
  clamp,
  color,
  hash,
  isRec,
  optNum,
  pick,
  safeUrl,
  text,
} from '../shared'

interface ReceiptItem {
  text: string
  source: string
  url?: string
}

function generateBarcode(seedText: string): {
  width: number
  rects: Array<{ x: number; w: number }>
} {
  let h = (hash(seedText) || 1) >>> 0
  let x = 0
  const rects: Array<{ x: number; w: number }> = []
  for (let i = 0; i < 48; i += 1) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0
    const w = 1 + ((h >>> 8) % 3)
    const gap = 1 + ((h >>> 16) % 2)
    rects.push({ x, w })
    x += w + gap
  }
  return { width: x, rects }
}

function formatTotal(totalVal: unknown, itemCount: number): string {
  const n = optNum(totalVal)
  if (n === undefined) {
    return itemCount === 1 ? '1 ITEM' : `${itemCount} ITEMS`
  }
  const pct =
    n >= 0 && n <= 1 && !Number.isInteger(n) ? Math.round(n * 100) : Math.round(clamp(n, 0, 100))
  return `${pct}%`
}

export default function Receipt({ props }: AtomProps<'receipt'>) {
  const claim = text(props.claim).slice(0, 200) || 'A2UI'
  const merchant = text(props.merchant).slice(0, 40) || 'EVIDENCE RECEIPT'
  const issued = text(props.issued).slice(0, 40)
  const footer = text(props.footer).slice(0, 120) || 'Sources listed. No unsourced stats.'
  const totalLabel = text(props.total_label).slice(0, 30) || 'CONFIDENCE'
  const accent = color(props.accent, '#4338ca')
  const printLast = bool(props.print_last, true)

  const rawItems = Array.isArray(props.items) ? props.items : []
  const items: ReceiptItem[] = []
  for (const entry of rawItems) {
    if (items.length >= 24) break
    if (typeof entry === 'string') {
      const t = entry.trim().slice(0, 160)
      if (t) items.push({ text: t, source: '' })
    } else if (isRec(entry)) {
      const t = pick(entry, 'text', 'label', 'title').slice(0, 160)
      if (!t) continue
      items.push({
        text: t,
        source: text(entry.source).slice(0, 60),
        url: safeUrl(entry.url),
      })
    }
  }

  const totalText = formatTotal(props.total, items.length)
  const barcode = generateBarcode(claim)

  return (
    <article
      data-a2ui-motion
      className='relative mx-auto mb-3 w-full max-w-[420px] rounded-t bg-[#fdfdfb] px-6 pt-6 pb-5 font-mono text-[#1e293b] text-[13px] leading-relaxed shadow-[0_10px_30px_rgba(0,0,0,0.16)]'
    >
      <style href='a2ui-receipt' precedence='default'>{`
        @keyframes a2ui-receipt-print {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: none; }
        }
      `}</style>

      <div className='text-center font-semibold text-[#475569] text-[11px] tracking-[0.16em]'>
        {merchant}
      </div>
      {issued ? (
        <div className='mt-0.5 text-center text-[#64748b] text-[11px]'>{issued}</div>
      ) : null}

      <h3 className='my-3.5 font-black font-sans text-[#0f172a] text-[22px] leading-tight tracking-[-0.02em]'>
        {claim}
      </h3>

      <div className='my-2.5 border-[#94a3b8] border-t border-dashed' />

      {items.length > 0 ? (
        <ol className='flex flex-col'>
          {items.map((item, idx) => {
            const isLast = printLast && idx === items.length - 1
            return (
              <li
                key={idx}
                className='flex items-baseline gap-2 py-1'
                style={isLast ? { animation: 'a2ui-receipt-print 0.7s steps(7) both' } : undefined}
              >
                <span className='shrink-0 text-[#64748b]'>{String(idx + 1).padStart(2, '0')}</span>
                <span className='min-w-0 flex-1 break-words'>{item.text}</span>
                {item.source ? (
                  <span className='max-w-[38%] shrink-0 truncate text-right'>
                    {item.url ? (
                      <a
                        href={item.url}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='underline-offset-2 hover:underline'
                        style={{ color: accent }}
                      >
                        {item.source}
                      </a>
                    ) : (
                      <span className='text-[#475569]'>{item.source}</span>
                    )}
                  </span>
                ) : null}
              </li>
            )
          })}
        </ol>
      ) : (
        <div className='py-1.5 text-[#64748b]'>(no evidence yet)</div>
      )}

      <div className='my-2.5 border-[#94a3b8] border-t border-dashed' />

      <div className='flex items-baseline justify-between font-bold text-[15px]'>
        <span>{totalLabel}</span>
        <span style={{ color: accent }}>{totalText}</span>
      </div>

      <div className='mx-auto mt-4 mb-1.5 max-w-[260px]'>
        <svg
          viewBox={`0 0 ${barcode.width} 30`}
          width='100%'
          height='30'
          preserveAspectRatio='none'
          fill='#0f172a'
          aria-hidden
        >
          {barcode.rects.map((bar, idx) => (
            <rect key={idx} x={bar.x} y={0} width={bar.w} height={30} />
          ))}
        </svg>
      </div>

      <div className='text-center text-[#64748b] text-[11px]'>{footer}</div>

      <div
        aria-hidden
        className='-bottom-[10px] pointer-events-none absolute right-0 left-0 h-[10px]'
        style={{
          background:
            'linear-gradient(-45deg, transparent 7px, #fdfdfb 0) 0 0/14px 10px repeat-x, linear-gradient(45deg, transparent 7px, #fdfdfb 0) 7px 0/14px 10px repeat-x',
        }}
      />
    </article>
  )
}
