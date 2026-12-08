'use client'

import { AtomCard, type AtomProps, bool, clamp, color, EmptyNote, num, text } from '../shared'

function countSyllables(word: string): number {
  const s = word.toLowerCase().replace(/[^a-z]/g, '')
  if (!s) return 0
  if (s.length <= 3) return 1
  let n = 0
  let prev = false
  for (let i = 0; i < s.length; i += 1) {
    const v = 'aeiouy'.includes(s[i])
    if (v && !prev) n += 1
    prev = v
  }
  if (s[s.length - 1] === 'e' && s.length > 2 && !'aeiouy'.includes(s[s.length - 2])) {
    n -= 1
  }
  return Math.max(1, n)
}

function splitSentences(prose: string): string[] {
  const out: string[] = []
  let cur = ''
  for (let i = 0; i < prose.length; i += 1) {
    const ch = prose[i]
    cur += ch
    if (ch === '.' || ch === '!' || ch === '?') {
      const nx = i + 1 < prose.length ? prose[i + 1] : ''
      if (nx === '' || nx === ' ' || nx === '\n' || nx === '\t' || nx === '\r') {
        if (cur.trim()) out.push(cur.trim())
        cur = ''
      }
    }
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}

function gradeLabel(f10: number): string {
  if (f10 >= 900) return 'very easy'
  if (f10 >= 800) return 'easy'
  if (f10 >= 700) return 'fairly easy'
  if (f10 >= 600) return 'plain English'
  if (f10 >= 500) return 'fairly hard'
  if (f10 >= 300) return 'hard'
  return 'very hard'
}

export default function ReadabilityCard({ props }: AtomProps<'readability_card'>) {
  const prose = text(props.text).slice(0, 5000)
  const title = text(props.title).slice(0, 80) || 'readability'
  const wpm = clamp(Math.round(num(props.wpm, 230)), 100, 500)
  const highlightLongest = bool(props.highlight_longest, true)
  const isDark = text(props.theme, 'light').toLowerCase() === 'dark'
  const accent = color(props.accent, '#0e7bb8')

  if (!prose.trim()) {
    return (
      <AtomCard eyebrow={title}>
        <EmptyNote>Provide prose text to compute readability metrics.</EmptyNote>
      </AtomCard>
    )
  }

  const sentences = splitSentences(prose)
  let words = 0
  let syllables = 0
  let longestIdx = -1
  let longestWords = 0

  for (let i = 0; i < sentences.length; i += 1) {
    const ws = sentences[i].split(/\s+/).filter(Boolean)
    words += ws.length
    for (const w of ws) syllables += countSyllables(w)
    if (ws.length > longestWords) {
      longestWords = ws.length
      longestIdx = i
    }
  }

  const S = sentences.length || 1
  const W = words || 1
  const flesch = 206.835 - 1.015 * (W / S) - 84.6 * (syllables / W)
  const f10 = clamp(Math.floor(flesch * 10 + 0.5), -1000, 1300)
  const fleschStr = `${f10 < 0 ? '-' : ''}${Math.floor(Math.abs(f10) / 10)}.${Math.abs(f10) % 10}`
  const grade = gradeLabel(f10)
  const mins = Math.ceil(words / wpm)
  const avgSentenceLen = (W / S).toFixed(2)
  const avgSyllables = (syllables / W).toFixed(2)

  const stats: Array<[string, string]> = [
    [String(words), 'words'],
    [String(sentences.length), 'sentences'],
    [`${mins} min`, 'to read'],
    [avgSentenceLen, 'words / sentence'],
    [avgSyllables, 'syllables / word'],
    [String(longestWords), 'longest sentence'],
  ]

  return (
    <AtomCard
      className={isDark ? '!border-slate-800 !bg-[#0f172a] !text-slate-100' : undefined}
      bodyClassName='flex flex-col gap-5'
    >
      <div className='flex flex-wrap items-start gap-6'>
        <div className='shrink-0'>
          <div
            className={`font-semibold text-[11px] uppercase tracking-[0.12em] ${isDark ? 'text-slate-400' : 'text-[var(--aurora-text3)]'}`}
          >
            {title}
          </div>
          <div
            className='mt-1 font-black text-[52px] leading-none tracking-[-0.04em]'
            style={{ color: accent }}
          >
            {fleschStr}
          </div>
          <div
            className={`mt-1.5 text-[13px] ${isDark ? 'text-slate-400' : 'text-[var(--aurora-text2)]'}`}
          >
            Flesch reading ease · {grade}
          </div>
        </div>

        <dl className='grid min-w-[200px] flex-1 grid-cols-2 gap-x-5 gap-y-3 pt-1 sm:grid-cols-3'>
          {stats.map(([val, lbl]) => (
            <div key={lbl}>
              <dd
                className={`font-bold font-mono text-[16px] ${isDark ? 'text-slate-100' : 'text-[var(--aurora-text)]'}`}
              >
                {val}
              </dd>
              <dt
                className={`text-[11px] uppercase tracking-[0.06em] ${isDark ? 'text-slate-400' : 'text-[var(--aurora-text3)]'}`}
              >
                {lbl}
              </dt>
            </div>
          ))}
        </dl>
      </div>

      <div
        className={`max-h-[220px] overflow-auto border-t pt-4 font-serif text-[15px] leading-relaxed ${
          isDark
            ? 'border-slate-800 text-slate-200'
            : 'border-[var(--aurora-line)] text-[var(--aurora-text)]'
        }`}
      >
        {sentences.map((sentence, idx) => {
          const mark = highlightLongest && idx === longestIdx && sentences.length > 1
          return (
            <span key={idx}>
              {mark ? (
                <mark
                  className='rounded-sm px-0.5 text-inherit'
                  style={{
                    background: `color-mix(in srgb, ${accent} 18%, transparent)`,
                    borderBottom: `2px solid ${accent}`,
                  }}
                >
                  {sentence}
                </mark>
              ) : (
                sentence
              )}
              {idx < sentences.length - 1 ? ' ' : ''}
            </span>
          )
        })}
      </div>
    </AtomCard>
  )
}
