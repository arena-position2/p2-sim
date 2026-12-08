'use client'

import { Database, RefreshCw } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  isRec,
  KeyValues,
  num,
  Pill,
  pick,
  type Rec,
  text,
} from '../shared'

function formatFieldValue(v: unknown): string {
  if (v === null || v === undefined) return 'null'
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return String(v)
  try {
    return JSON.stringify(v)
  } catch {
    return text(v, '—')
  }
}

export default function FirestoreRead({ props }: AtomProps<'firestore_read'>) {
  const name = pick(props, 'name', 'title') || 'Firestore Document'
  const project = text(props.project)
  const collection = text(props.collection)
  const docId = text(props.doc_id)
  const refresh = Math.max(0, Math.round(num(props.refresh, 0)))

  const pathParts = [project, collection, docId].filter(Boolean)
  const docPath = pathParts.join(' / ')

  const rawDoc = isRec(props.data)
    ? props.data
    : isRec(props.document)
      ? props.document
      : isRec(props.fields)
        ? props.fields
        : null

  const docRows: Array<[string, string]> = rawDoc
    ? Object.entries(rawDoc as Rec).map(([k, v]) => [k, formatFieldValue(v)])
    : []

  return (
    <AtomCard
      eyebrow='Firestore Connector'
      title={
        <span className='inline-flex items-center gap-2'>
          <Database className='size-4 text-[var(--aurora-c2)]' />
          <span>{name}</span>
        </span>
      }
      subtitle={docPath ? <span className='font-mono text-[12px]'>{docPath}</span> : undefined}
      actions={
        refresh > 0 ? (
          <Pill tone='info'>
            <RefreshCw className='size-3' />
            {refresh}s
          </Pill>
        ) : (
          <Pill tone='neutral'>Read once</Pill>
        )
      }
    >
      {docRows.length > 0 ? (
        <KeyValues rows={docRows} />
      ) : (
        <EmptyNote>
          {docPath
            ? `Bound to ${docPath} — awaiting document snapshot.`
            : 'No Firestore document configured.'}
        </EmptyNote>
      )}
    </AtomCard>
  )
}
