'use client'

import { ExternalLink, FileSpreadsheet } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, Pill, rec, safeUrl, text } from '../shared'

function extractTable(
  raw: Record<string, unknown>
): { headers: string[]; rows: string[][] } | null {
  const candidate = raw.rows ?? raw.data ?? raw.values
  if (!Array.isArray(candidate) || !candidate.length) return null

  if (Array.isArray(candidate[0])) {
    const matrix = candidate.map((row) =>
      Array.isArray(row) ? row.map((cell) => text(cell)) : [text(row)]
    )
    const explicitHeaders = Array.isArray(raw.headers) ? raw.headers.map((h) => text(h)) : null
    if (explicitHeaders?.length) {
      return { headers: explicitHeaders, rows: matrix }
    }
    return { headers: matrix[0], rows: matrix.slice(1) }
  }

  if (typeof candidate[0] === 'object' && candidate[0] !== null) {
    const firstObj = candidate[0] as Record<string, unknown>
    const headers = Array.isArray(raw.headers)
      ? raw.headers.map((h) => text(h))
      : Object.keys(firstObj)
    const rows = candidate.map((row) => {
      const r = rec(row)
      return headers.map((h) => text(r[h]))
    })
    return { headers, rows }
  }

  return null
}

export default function SheetPreview({ props, emit }: AtomProps<'sheet_preview'>) {
  const raw = rec(props)
  const spreadsheetId = text(props.spreadsheet_id).trim()
  const sheetName = text(props.sheet_name, 'Sheet1')
  const range = text(props.range)
  const table = extractTable(raw)

  const safeSheetUrl =
    spreadsheetId && /^[a-zA-Z0-9_-]+$/.test(spreadsheetId)
      ? safeUrl(`https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}`)
      : undefined

  const shortId = spreadsheetId.length > 22 ? `${spreadsheetId.slice(0, 22)}…` : spreadsheetId
  const rangeLabel = range ? `${sheetName}!${range}` : sheetName

  return (
    <AtomCard
      title='Sheet Preview'
      subtitle={rangeLabel}
      actions={
        <div className='flex items-center gap-2'>
          <Pill tone='info'>
            <FileSpreadsheet aria-hidden className='size-3' />
            {sheetName}
          </Pill>
          {safeSheetUrl ? (
            <a
              href={safeSheetUrl}
              target='_blank'
              rel='noopener noreferrer'
              onClick={() => emit('press')}
              className='inline-flex items-center gap-1 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-medium text-[12px] text-[var(--aurora-accent)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              Open
              <ExternalLink aria-hidden className='size-3' />
            </a>
          ) : null}
        </div>
      }
      footer={
        shortId ? (
          <div className='truncate font-mono text-[11px] text-[var(--aurora-text3)]'>
            Spreadsheet ID: {shortId}
          </div>
        ) : undefined
      }
    >
      {table && (table.headers.length > 0 || table.rows.length > 0) ? (
        <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
          <table className='w-full border-collapse text-left text-[13px]'>
            {table.headers.length ? (
              <thead>
                <tr className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)]'>
                  {table.headers.map((header, i) => (
                    <th
                      key={i}
                      className='whitespace-nowrap px-3 py-2 font-semibold text-[var(--aurora-text2)]'
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
            ) : null}
            <tbody>
              {table.rows.map((row, rIdx) => (
                <tr key={rIdx} className='border-[var(--aurora-line)] border-b last:border-b-0'>
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className='whitespace-nowrap px-3 py-2 text-[var(--aurora-text)]'
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyNote>
          {spreadsheetId
            ? `No preview rows supplied for ${rangeLabel}.`
            : 'No spreadsheet range or preview data provided.'}
        </EmptyNote>
      )}
    </AtomCard>
  )
}
