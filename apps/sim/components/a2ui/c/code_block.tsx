'use client'

import { useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { type AtomProps, EmptyNote, text } from '../shared'

type TokenKind = 'plain' | 'comment' | 'string' | 'keyword' | 'number' | 'key'

interface Token {
  kind: TokenKind
  value: string
}

const KEYWORDS = new Set([
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'def',
  'default',
  'delete',
  'do',
  'elif',
  'else',
  'enum',
  'export',
  'extends',
  'false',
  'finally',
  'fn',
  'for',
  'from',
  'func',
  'function',
  'if',
  'impl',
  'import',
  'in',
  'interface',
  'let',
  'match',
  'new',
  'nil',
  'none',
  'null',
  'package',
  'pass',
  'private',
  'pub',
  'public',
  'raise',
  'return',
  'select',
  'self',
  'static',
  'struct',
  'switch',
  'throw',
  'true',
  'try',
  'type',
  'typeof',
  'undefined',
  'use',
  'var',
  'void',
  'where',
  'while',
  'with',
  'yield',
  'True',
  'False',
  'None',
])

const TOKEN_RE =
  /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g

function tokenize(code: string, isJson: boolean): Token[] {
  const tokens: Token[] = []
  let last = 0
  TOKEN_RE.lastIndex = 0

  let match = TOKEN_RE.exec(code)
  while (match !== null) {
    if (match.index > last) {
      tokens.push({ kind: 'plain', value: code.slice(last, match.index) })
    }
    const val = match[0]
    let kind: TokenKind = 'plain'
    if (val.startsWith('//') || val.startsWith('/*') || (!isJson && val.startsWith('#'))) {
      kind = 'comment'
    } else if (val.startsWith('"') || val.startsWith("'") || val.startsWith('`')) {
      const rest = code.slice(match.index + val.length)
      kind = isJson && /^\s*:/.test(rest) ? 'key' : 'string'
    } else if (/^\d/.test(val)) {
      kind = 'number'
    } else if (KEYWORDS.has(val)) {
      kind = 'keyword'
    }
    tokens.push({ kind, value: val })
    last = match.index + val.length
    match = TOKEN_RE.exec(code)
  }
  if (last < code.length) {
    tokens.push({ kind: 'plain', value: code.slice(last) })
  }
  return tokens
}

const TOKEN_CLASS: Record<TokenKind, string> = {
  plain: 'text-[#e2e8f0]',
  comment: 'text-[#64748b] italic',
  string: 'text-[#86efac]',
  keyword: 'text-[#c084fc] font-medium',
  number: 'text-[#fbbf24]',
  key: 'text-[#7dd3fc]',
}

export default function CodeBlock({ props, emit }: AtomProps<'code_block'>) {
  const language = text(props.language)
  const content = text(props.content)
  const [copied, setCopied] = useState(false)

  const tokens = useMemo(
    () => tokenize(content, language.toLowerCase() === 'json'),
    [content, language]
  )

  if (!content) {
    return <EmptyNote>No code provided</EmptyNote>
  }

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(content)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1800)
      }
    } catch {
      // Clipboard may be unavailable
    }
    emit('press')
  }

  return (
    <div className='min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#0d1117] shadow-sm'>
      <div className='flex items-center justify-between gap-2 border-white/10 border-b bg-[#161b22] px-4 py-2'>
        <span className='font-mono font-semibold text-[#94a3b8] text-[11px] uppercase tracking-[0.06em]'>
          {language || 'code'}
        </span>
        <button
          type='button'
          onClick={handleCopy}
          aria-label={copied ? 'Copied code' : 'Copy code'}
          className='inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-medium text-[#cbd5e1] text-[11px] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          {copied ? <Check className='size-3 text-emerald-400' /> : <Copy className='size-3' />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className='overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed'>
        <code>
          {tokens.map((tok, idx) => (
            <span key={idx} className={TOKEN_CLASS[tok.kind]}>
              {tok.value}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
