'use client'

import {
  AtomCard,
  type AtomProps,
  bool,
  clamp,
  isRec,
  length,
  MotionStyles,
  num,
  text,
} from '../shared'

const SHIMMER_STYLE = {
  backgroundImage:
    'linear-gradient(90deg, var(--aurora-track) 0%, var(--aurora-glass2) 50%, var(--aurora-track) 100%)',
  backgroundSize: '200% 100%',
  animation: 'a2ui-shimmer 1.6s ease-in-out infinite',
}

export default function LoadingSkeleton({ props }: AtomProps<'loading_skeleton'>) {
  const lines = clamp(Math.round(num(props.lines, 3)), 1, 12)
  const hasImage = bool(props.has_image, false)
  const customShapes = Array.isArray(props.shape) ? props.shape.filter(isRec) : null
  const shapeKind = typeof props.shape === 'string' ? props.shape.trim().toLowerCase() : 'card'

  const lineWidths = (count: number) =>
    Array.from({ length: count }, (_, i) => {
      if (i === 0) return '100%'
      if (i === count - 1) return '62%'
      return i % 2 === 1 ? '88%' : '94%'
    })

  return (
    <AtomCard>
      <MotionStyles />
      <div
        role='status'
        aria-busy='true'
        aria-label='Loading content'
        data-a2ui-motion
        className='flex flex-col gap-3'
      >
        {hasImage ? <div className='h-36 w-full rounded-xl' style={SHIMMER_STYLE} /> : null}

        {customShapes && customShapes.length > 0 ? (
          <div className='flex flex-col gap-2.5'>
            {customShapes.slice(0, 12).map((item, idx) => {
              const kind = text(item.type, 'rect').toLowerCase()
              const w = length(item.width, '100%')
              const h = length(item.height, kind === 'circle' ? '40px' : '16px')
              return (
                <div
                  key={idx}
                  className={kind === 'circle' ? 'rounded-full' : 'rounded-md'}
                  style={{ ...SHIMMER_STYLE, width: w, height: h, maxWidth: '100%' }}
                />
              )
            })}
          </div>
        ) : shapeKind === 'table' ? (
          <div className='flex flex-col gap-2.5'>
            <div className='grid grid-cols-4 gap-3 border-[var(--aurora-line)] border-b pb-2.5'>
              {Array.from({ length: 4 }, (_, idx) => (
                <div key={idx} className='h-3 w-3/4 rounded-md' style={SHIMMER_STYLE} />
              ))}
            </div>
            {Array.from({ length: lines }, (_, rowIdx) => (
              <div key={rowIdx} className='grid grid-cols-4 gap-3 py-1'>
                <div className='h-3.5 w-5/6 rounded-md' style={SHIMMER_STYLE} />
                <div className='h-3.5 w-2/3 rounded-md' style={SHIMMER_STYLE} />
                <div className='h-3.5 w-1/2 rounded-md' style={SHIMMER_STYLE} />
                <div className='h-3.5 w-3/4 rounded-md' style={SHIMMER_STYLE} />
              </div>
            ))}
          </div>
        ) : shapeKind === 'stats' ? (
          <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
            {Array.from({ length: clamp(lines, 2, 4) }, (_, idx) => (
              <div
                key={idx}
                className='flex flex-col gap-2 rounded-xl border border-[var(--aurora-line)] p-3'
              >
                <div className='h-2.5 w-1/2 rounded-md' style={SHIMMER_STYLE} />
                <div className='h-6 w-2/3 rounded-md' style={SHIMMER_STYLE} />
              </div>
            ))}
          </div>
        ) : shapeKind === 'cards' ? (
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {Array.from({ length: clamp(lines, 2, 6) }, (_, idx) => (
              <div
                key={idx}
                className='flex flex-col gap-2 rounded-xl border border-[var(--aurora-line)] p-3.5'
              >
                <div className='h-4 w-3/4 rounded-md' style={SHIMMER_STYLE} />
                <div className='h-3 w-full rounded-md' style={SHIMMER_STYLE} />
                <div className='h-3 w-2/3 rounded-md' style={SHIMMER_STYLE} />
              </div>
            ))}
          </div>
        ) : shapeKind === 'chart' ? (
          <div className='flex h-40 items-end gap-3 border-[var(--aurora-line)] border-b px-2 pb-2'>
            {[0.45, 0.8, 0.6, 0.95, 0.7, 0.5]
              .slice(0, Math.max(3, lines * 2))
              .map((height, idx) => (
                <div
                  key={idx}
                  className='flex-1 rounded-t-md'
                  style={{ ...SHIMMER_STYLE, height: `${height * 100}%` }}
                />
              ))}
          </div>
        ) : shapeKind === 'form' ? (
          <div className='flex flex-col gap-4'>
            {Array.from({ length: lines }, (_, idx) => (
              <div key={idx} className='flex flex-col gap-2'>
                <div className='h-2.5 w-1/4 rounded-md' style={SHIMMER_STYLE} />
                <div className='h-9 w-full rounded-lg' style={SHIMMER_STYLE} />
              </div>
            ))}
          </div>
        ) : shapeKind === 'media' ? (
          <div className='aspect-video w-full rounded-xl' style={SHIMMER_STYLE} />
        ) : shapeKind === 'list' ? (
          <div className='flex flex-col gap-3'>
            {Array.from({ length: lines }, (_, idx) => (
              <div key={idx} className='flex items-center gap-3'>
                <div className='size-9 shrink-0 rounded-full' style={SHIMMER_STYLE} />
                <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
                  <div className='h-3.5 w-2/3 rounded-md' style={SHIMMER_STYLE} />
                  <div className='h-2.5 w-1/2 rounded-md' style={SHIMMER_STYLE} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className='flex flex-col gap-2.5'>
            {lineWidths(lines).map((w, idx) => (
              <div key={idx} className='h-3.5 rounded-md' style={{ ...SHIMMER_STYLE, width: w }} />
            ))}
          </div>
        )}
        <span className='sr-only'>Loading…</span>
      </div>
    </AtomCard>
  )
}
