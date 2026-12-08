'use client'

import type { ReactNode } from 'react'
import { AtomCard, type AtomProps, EmptyNote, length, pick, text } from '../shared'

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
  pi: 'π',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  theta: 'θ',
  lambda: 'λ',
  mu: 'μ',
  sigma: 'σ',
  tau: 'τ',
  phi: 'φ',
  omega: 'ω',
  Delta: 'Δ',
  Sigma: 'Σ',
  Omega: 'Ω',
  sum: '∑',
  prod: '∏',
  int: '∫',
  infin: '∞',
  plusmn: '±',
  times: '×',
  middot: '·',
  divide: '÷',
  le: '≤',
  ge: '≥',
  ne: '≠',
  asymp: '≈',
  equiv: '≡',
  rarr: '→',
  larr: '←',
  rArr: '⇒',
  minus: '−',
  radic: '√',
  part: '∂',
  nabla: '∇',
}

const TEX_SYMBOLS: Record<string, string> = {
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  varepsilon: 'ε',
  zeta: 'ζ',
  eta: 'η',
  theta: 'θ',
  iota: 'ι',
  kappa: 'κ',
  lambda: 'λ',
  mu: 'μ',
  nu: 'ν',
  xi: 'ξ',
  pi: 'π',
  rho: 'ρ',
  sigma: 'σ',
  tau: 'τ',
  phi: 'φ',
  varphi: 'φ',
  chi: 'χ',
  psi: 'ψ',
  omega: 'ω',
  Gamma: 'Γ',
  Delta: 'Δ',
  Theta: 'Θ',
  Lambda: 'Λ',
  Pi: 'Π',
  Sigma: 'Σ',
  Phi: 'Φ',
  Psi: 'Ψ',
  Omega: 'Ω',
  sum: '∑',
  prod: '∏',
  int: '∫',
  oint: '∮',
  infty: '∞',
  pm: '±',
  mp: '∓',
  times: '×',
  cdot: '·',
  div: '÷',
  leq: '≤',
  le: '≤',
  geq: '≥',
  ge: '≥',
  neq: '≠',
  ne: '≠',
  approx: '≈',
  equiv: '≡',
  sim: '∼',
  propto: '∝',
  to: '→',
  rightarrow: '→',
  leftarrow: '←',
  Rightarrow: '⇒',
  Leftarrow: '⇐',
  iff: '⇔',
  in: '∈',
  notin: '∉',
  subset: '⊂',
  subseteq: '⊆',
  cup: '∪',
  cap: '∩',
  forall: '∀',
  exists: '∃',
  partial: '∂',
  nabla: '∇',
  ldots: '…',
  cdots: '⋯',
  quad: '  ',
  qquad: '    ',
  left: '',
  right: '',
}

const ALLOWED_MATHML_TAGS = new Set([
  'math',
  'mrow',
  'mi',
  'mn',
  'mo',
  'mtext',
  'mspace',
  'mfrac',
  'msup',
  'msub',
  'msubsup',
  'msqrt',
  'mroot',
  'mover',
  'munder',
  'munderover',
  'mtable',
  'mtr',
  'mtd',
  'mfenced',
])

function decodeEntities(raw: string): string {
  return raw.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (full, body: string) => {
    if (body.startsWith('#x') || body.startsWith('#X')) {
      const cp = Number.parseInt(body.slice(2), 16)
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : full
    }
    if (body.startsWith('#')) {
      const cp = Number.parseInt(body.slice(1), 10)
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : full
    }
    return ENTITIES[body] ?? full
  })
}

type MathNode = { tag: string; children: Array<MathNode | string> }

function parseMathML(input: string): MathNode[] {
  const tokens = input.match(/<\/?[a-z][a-z0-9:-]*(?:\s[^>]*)?\/?>|[^<]+/gi) ?? []
  const root: MathNode = { tag: 'root', children: [] }
  const stack: MathNode[] = [root]

  for (const tok of tokens) {
    if (tok.startsWith('</')) {
      const name = tok.slice(2, -1).trim().toLowerCase().replace(/^.*:/, '')
      if (stack.length > 1 && stack[stack.length - 1].tag === name) {
        stack.pop()
      }
    } else if (tok.startsWith('<')) {
      const selfClosing = tok.endsWith('/>')
      const nameMatch = tok.match(/^<([a-z][a-z0-9:-]*)/i)
      const name = (nameMatch?.[1] ?? '').toLowerCase().replace(/^.*:/, '')
      if (!ALLOWED_MATHML_TAGS.has(name)) {
        if (!selfClosing && (name === 'script' || name === 'style' || name === 'annotation-xml')) {
          // Push a dropped sentinel so text inside script/style is skipped
          stack.push({ tag: '__drop__', children: [] })
        }
        continue
      }
      const node: MathNode = { tag: name, children: [] }
      if (stack[stack.length - 1].tag !== '__drop__') {
        stack[stack.length - 1].children.push(node)
      }
      if (!selfClosing) stack.push(node)
    } else {
      const parent = stack[stack.length - 1]
      if (parent.tag === '__drop__') continue
      const decoded = decodeEntities(tok)
      if (decoded.trim()) parent.children.push(decoded.trim())
    }
  }
  return root.children.filter((c): c is MathNode => typeof c !== 'string')
}

function renderMathMLNode(node: MathNode | string, key: string): ReactNode {
  if (typeof node === 'string') return node
  const kids = node.children.map((c, idx) => renderMathMLNode(c, `${key}-${idx}`))

  switch (node.tag) {
    case 'mi':
      return (
        <span key={key} className='italic'>
          {kids}
        </span>
      )
    case 'mn':
    case 'mtext':
      return <span key={key}>{kids}</span>
    case 'mo':
      return (
        <span key={key} className='mx-0.5'>
          {kids}
        </span>
      )
    case 'mspace':
      return <span key={key} className='inline-block w-2' />
    case 'mfrac':
      return (
        <span
          key={key}
          className='mx-1 inline-flex flex-col items-center align-middle leading-tight'
        >
          <span className='border-current border-b px-1 pb-0.5 text-[0.82em]'>{kids[0]}</span>
          <span className='px-1 pt-0.5 text-[0.82em]'>{kids[1]}</span>
        </span>
      )
    case 'msup':
      return (
        <span key={key} className='inline-flex items-baseline'>
          {kids[0]}
          <sup className='ml-0.5 text-[0.72em]'>{kids[1]}</sup>
        </span>
      )
    case 'msub':
      return (
        <span key={key} className='inline-flex items-baseline'>
          {kids[0]}
          <sub className='ml-0.5 text-[0.72em]'>{kids[1]}</sub>
        </span>
      )
    case 'msubsup':
      return (
        <span key={key} className='inline-flex items-baseline'>
          {kids[0]}
          <span className='ml-0.5 inline-flex flex-col text-[0.68em] leading-none'>
            <span>{kids[2]}</span>
            <span>{kids[1]}</span>
          </span>
        </span>
      )
    case 'msqrt':
      return (
        <span key={key} className='inline-flex items-baseline'>
          <span aria-hidden>√</span>
          <span className='border-current border-t px-0.5'>{kids}</span>
        </span>
      )
    case 'mroot':
      return (
        <span key={key} className='inline-flex items-baseline'>
          <sup className='mr-0.5 text-[0.65em]'>{kids[1]}</sup>
          <span aria-hidden>√</span>
          <span className='border-current border-t px-0.5'>{kids[0]}</span>
        </span>
      )
    case 'mover':
    case 'munder':
    case 'munderover':
      return (
        <span
          key={key}
          className='mx-0.5 inline-flex flex-col items-center align-middle leading-none'
        >
          {node.tag === 'mover' || node.tag === 'munderover' ? (
            <span className='text-[0.68em]'>{kids[node.tag === 'mover' ? 1 : 2]}</span>
          ) : null}
          <span>{kids[0]}</span>
          {node.tag === 'munder' || node.tag === 'munderover' ? (
            <span className='text-[0.68em]'>{kids[1]}</span>
          ) : null}
        </span>
      )
    case 'mtable':
      return (
        <span key={key} className='mx-1 inline-grid gap-1 align-middle'>
          {kids}
        </span>
      )
    case 'mtr':
      return (
        <span key={key} className='inline-flex items-center justify-center gap-3'>
          {kids}
        </span>
      )
    case 'mtd':
      return (
        <span key={key} className='inline-flex items-center'>
          {kids}
        </span>
      )
    default:
      return (
        <span key={key} className='inline-flex flex-wrap items-baseline gap-0.5'>
          {kids}
        </span>
      )
  }
}

function readGroup(src: string, start: number): [string, number] {
  if (src[start] !== '{') {
    if (src[start] === '\\') {
      const m = src.slice(start).match(/^\\[a-zA-Z]+/)
      if (m) return [m[0], start + m[0].length]
    }
    return [src[start] ?? '', start + 1]
  }
  let depth = 0
  let i = start
  while (i < src.length) {
    if (src[i] === '{') depth += 1
    else if (src[i] === '}') {
      depth -= 1
      if (depth === 0) return [src.slice(start + 1, i), i + 1]
    }
    i += 1
  }
  return [src.slice(start + 1), src.length]
}

function renderTeX(src: string, prefix = 't'): ReactNode[] {
  const out: ReactNode[] = []
  let i = 0
  let buf = ''

  const flush = () => {
    if (buf) {
      out.push(buf)
      buf = ''
    }
  }

  while (i < src.length) {
    const ch = src[i]
    if (ch === '\\' && /[a-zA-Z]/.test(src[i + 1] ?? '')) {
      const m = src.slice(i).match(/^\\([a-zA-Z]+)/)
      if (m) {
        const cmd = m[1]
        const next = i + m[0].length
        if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac') {
          flush()
          const [numStr, afterNum] = readGroup(src, next)
          const [denStr, afterDen] = readGroup(src, afterNum)
          out.push(
            <span
              key={`${prefix}-f-${i}`}
              className='mx-1 inline-flex flex-col items-center align-middle leading-tight'
            >
              <span className='border-current border-b px-1 pb-0.5 text-[0.82em]'>
                {renderTeX(numStr, `${prefix}-fn-${i}`)}
              </span>
              <span className='px-1 pt-0.5 text-[0.82em]'>
                {renderTeX(denStr, `${prefix}-fd-${i}`)}
              </span>
            </span>
          )
          i = afterDen
          continue
        }
        if (cmd === 'sqrt') {
          flush()
          const [arg, after] = readGroup(src, next)
          out.push(
            <span key={`${prefix}-sq-${i}`} className='inline-flex items-baseline'>
              <span aria-hidden>√</span>
              <span className='border-current border-t px-0.5'>
                {renderTeX(arg, `${prefix}-sqa-${i}`)}
              </span>
            </span>
          )
          i = after
          continue
        }
        if (cmd === 'text' || cmd === 'mathrm' || cmd === 'operatorname') {
          flush()
          const [arg, after] = readGroup(src, next)
          out.push(
            <span key={`${prefix}-tx-${i}`} className='not-italic'>
              {arg}
            </span>
          )
          i = after
          continue
        }
        if (Object.hasOwn(TEX_SYMBOLS, cmd)) {
          buf += TEX_SYMBOLS[cmd]
          i = next
          continue
        }
        buf += cmd
        i = next
        continue
      }
    }

    if (ch === '^' || ch === '_') {
      flush()
      const [arg, after] = readGroup(src, i + 1)
      if (ch === '^') {
        out.push(
          <sup key={`${prefix}-sup-${i}`} className='text-[0.72em]'>
            {renderTeX(arg, `${prefix}-supc-${i}`)}
          </sup>
        )
      } else {
        out.push(
          <sub key={`${prefix}-sub-${i}`} className='text-[0.72em]'>
            {renderTeX(arg, `${prefix}-subc-${i}`)}
          </sub>
        )
      }
      i = after
      continue
    }

    if (ch === '{' || ch === '}') {
      i += 1
      continue
    }

    buf += ch
    i += 1
  }

  flush()
  return out
}

export default function MathBlock({ props }: AtomProps<'math_block'>) {
  const raw = pick(
    props,
    'mathml',
    'tex',
    'latex',
    'formula',
    'equation',
    'expression',
    'content'
  ).trim()
  const caption = text(props.caption).trim()
  const eqNumber = text(props.number).trim()
  const align = text(props.align, 'center').toLowerCase() === 'left' ? 'left' : 'center'
  const fontSize = length(props.size) ?? 'clamp(1.05rem, 2.2vw, 1.45rem)'

  if (!raw) {
    return <EmptyNote>No equation provided.</EmptyNote>
  }

  const looksLikeMathML =
    /<(math|mrow|mi|mn|mo|mfrac|msup|msub|msqrt|mroot|mover|munder|mtable)\b/i.test(raw)
  const parsedMathML = looksLikeMathML ? parseMathML(raw) : []
  const rendered =
    parsedMathML.length > 0
      ? parsedMathML.map((node, idx) => renderMathMLNode(node, `m-${idx}`))
      : renderTeX(raw)

  return (
    <AtomCard bodyClassName='relative'>
      <div
        className={`flex items-center gap-4 ${align === 'left' ? 'justify-between' : 'justify-center'}`}
      >
        <div
          className={`min-w-0 overflow-x-auto py-2 font-serif text-[var(--aurora-text)] ${align === 'left' ? 'text-left' : 'text-center'}`}
          style={{
            fontSize,
            fontFamily: "math, 'STIX Two Math', 'Latin Modern Math', Georgia, serif",
          }}
        >
          {rendered}
        </div>
        {eqNumber ? (
          <span className='shrink-0 font-mono text-[12px] text-[var(--aurora-text3)]'>
            {eqNumber}
          </span>
        ) : null}
      </div>
      {caption ? (
        <p
          className={`mt-2 text-[12px] text-[var(--aurora-text3)] leading-relaxed ${align === 'left' ? 'text-left' : 'text-center'}`}
        >
          {caption}
        </p>
      ) : null}
    </AtomCard>
  )
}
