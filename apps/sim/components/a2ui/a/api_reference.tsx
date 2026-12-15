'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  isRec,
  itemsOf,
  Pill,
  pick,
  Rich,
  type Tone,
  text,
} from '../shared'

const KIND_TONE: Record<string, Tone> = {
  function: 'info',
  endpoint: 'success',
  class: 'warning',
  method: 'accent',
}

const HTTP_METHOD_TONE: Record<string, Tone> = {
  GET: 'success',
  POST: 'info',
  PUT: 'warning',
  PATCH: 'warning',
  DELETE: 'error',
}

export default function ApiReference({ props, emit }: AtomProps<'api_reference'>) {
  const raw = props as Record<string, unknown>
  const name = pick(raw, 'name', 'title')
  const signature = text(raw.signature)
  const kind = text(props.kind, 'function').toLowerCase()
  const httpMethod = text(props.method).toUpperCase()
  const description = pick(raw, 'description', 'body')
  const deprecated = bool(props.deprecated, false)
  const params = itemsOf(raw, 'parameters', 'params')
  const [copied, setCopied] = useState(false)

  const returnsObj = isRec(props.returns) ? props.returns : null
  const returnsText = returnsObj ? text(returnsObj.type) : text(props.returns)
  const returnsDesc = returnsObj ? text(returnsObj.description) : ''

  const exampleObj = isRec(props.example) ? props.example : null
  const exampleCode = exampleObj ? text(exampleObj.code) : text(props.example)
  const exampleLang = exampleObj ? text(exampleObj.language) : ''
  const exampleLabel = exampleObj ? text(exampleObj.label, 'Example') : 'Example'

  if (!name && !signature && !description) {
    return (
      <AtomCard>
        <EmptyNote>No API reference details provided.</EmptyNote>
      </AtomCard>
    )
  }

  const handleCopy = () => {
    if (exampleCode && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(exampleCode).catch(() => {})
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    }
    emit('press')
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-4'>
      <div className='flex flex-wrap items-center gap-2 border-[var(--aurora-line)] border-b pb-3'>
        {httpMethod ? (
          <Pill tone={HTTP_METHOD_TONE[httpMethod] ?? 'info'}>{httpMethod}</Pill>
        ) : null}
        <Pill tone={KIND_TONE[kind] ?? 'info'}>{kind}</Pill>
        <code className='min-w-0 break-all font-bold font-mono text-[14px] text-[var(--aurora-text)]'>
          {signature || name}
        </code>
        {deprecated ? <Pill tone='error'>DEPRECATED</Pill> : null}
      </div>

      {description ? (
        <Rich value={description} className='text-[13.5px] text-[var(--aurora-text2)] leading-6' />
      ) : null}

      {params.length > 0 ? (
        <div className='flex flex-col gap-2'>
          <div className='font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
            Parameters
          </div>
          <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
            <table className='w-full border-collapse text-left text-[12.5px]'>
              <thead>
                <tr className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
                  <th className='px-3 py-2'>Name</th>
                  <th className='px-3 py-2'>Type</th>
                  <th className='px-3 py-2'>Req</th>
                  <th className='px-3 py-2'>Description</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-[var(--aurora-line)]'>
                {params.map((p, idx) => {
                  const isReq = bool(p.required, false)
                  const defVal = text(p.default)
                  return (
                    <tr key={idx} className='align-top'>
                      <td className='whitespace-nowrap px-3 py-2 font-mono font-semibold text-[var(--aurora-accent)]'>
                        {pick(p, 'name', 'param', 'key') || '—'}
                      </td>
                      <td className='whitespace-nowrap px-3 py-2 font-mono text-[var(--aurora-c2)]'>
                        {text(p.type, 'any')}
                      </td>
                      <td className='whitespace-nowrap px-3 py-2'>
                        {isReq ? <Pill tone='error'>req</Pill> : <Pill tone='neutral'>opt</Pill>}
                      </td>
                      <td className='min-w-[160px] px-3 py-2 text-[var(--aurora-text2)]'>
                        <Rich
                          value={pick(p, 'description', 'desc', 'text')}
                          className='text-[12.5px] leading-5'
                        />
                        {defVal ? (
                          <div className='mt-1 font-mono text-[11px] text-[var(--aurora-done)]'>
                            default: {defVal}
                          </div>
                        ) : null}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {returnsText ? (
        <div className='flex flex-col gap-1'>
          <div className='font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
            Returns
          </div>
          <div className='rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2 text-[13px] text-[var(--aurora-text)]'>
            {returnsDesc ? (
              <>
                <code className='font-mono font-semibold text-[12.5px] text-[var(--aurora-c2)]'>
                  {returnsText}
                </code>
                <span className='text-[var(--aurora-text2)]'> — {returnsDesc}</span>
              </>
            ) : (
              <Rich value={returnsText} className='text-[13px]' />
            )}
          </div>
        </div>
      ) : null}

      {exampleCode ? (
        <div className='flex flex-col gap-1.5'>
          <div className='flex items-center justify-between gap-2'>
            <div className='flex items-center gap-2'>
              <span className='font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
                {exampleLabel}
              </span>
              {exampleLang ? <Pill tone='neutral'>{exampleLang}</Pill> : null}
            </div>
            <button
              type='button'
              onClick={handleCopy}
              className='inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2 py-0.5 font-medium text-[11px] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              aria-label='Copy example code'
            >
              {copied ? (
                <Check className='size-3 text-[var(--aurora-done)]' />
              ) : (
                <Copy className='size-3' />
              )}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className='m-0 overflow-x-auto rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-3.5 font-mono text-[12px] text-[var(--aurora-text)] leading-6'>
            <code>{exampleCode}</code>
          </pre>
        </div>
      ) : null}
    </AtomCard>
  )
}
