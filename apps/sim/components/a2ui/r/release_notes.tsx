'use client'

import {
  AtomCard,
  type AtomProps,
  EmptyNote,
  list,
  Pill,
  pick,
  Rich,
  rec,
  TONE,
  type Tone,
  text,
} from '../shared'

type ReleaseSection = {
  label: string
  tone: Tone
  items: string[]
}

function toStrings(value: unknown): string[] {
  return list(value)
    .map((entry) => text(entry).trim())
    .filter(Boolean)
}

export default function ReleaseNotes({ props }: AtomProps<'release_notes'>) {
  const raw = rec(props)
  const title = text(props.title, 'Release Notes')
  const version = pick(raw, 'version', 'tag')
  const date = text(raw.date)

  const allSections: ReleaseSection[] = [
    { label: 'Added', tone: 'success', items: toStrings(props.added) },
    { label: 'Fixed', tone: 'info', items: toStrings(props.fixed) },
    { label: 'Changed', tone: 'warning', items: toStrings(props.changed) },
    { label: 'Removed', tone: 'error', items: toStrings(raw.removed ?? raw.deprecated) },
  ]
  const sections = allSections.filter((section) => section.items.length > 0)

  return (
    <AtomCard
      title={title}
      subtitle={date || undefined}
      actions={version ? <Pill tone='accent'>{version}</Pill> : undefined}
      bodyClassName='flex flex-col gap-4'
    >
      {sections.length ? (
        sections.map((section) => {
          const palette = TONE[section.tone]
          return (
            <div key={section.label} className='flex flex-col gap-2'>
              <div className='flex items-center gap-2'>
                <Pill tone={section.tone} dot>
                  {section.label}
                </Pill>
                <span className='font-medium text-[11px] text-[var(--aurora-text3)]'>
                  {section.items.length}
                </span>
              </div>
              <ul className='flex flex-col gap-1.5 pl-1'>
                {section.items.map((item, index) => (
                  <li
                    key={index}
                    className='flex items-start gap-2.5 text-[13px] text-[var(--aurora-text2)] leading-relaxed'
                  >
                    <span
                      aria-hidden
                      className={`mt-2 size-1.5 shrink-0 rounded-full ${palette.dot}`}
                    />
                    <Rich
                      value={item}
                      className='min-w-0 flex-1 text-[13px] text-[var(--aurora-text2)] leading-relaxed'
                    />
                  </li>
                ))}
              </ul>
            </div>
          )
        })
      ) : (
        <EmptyNote>No changes listed for this release.</EmptyNote>
      )}
    </AtomCard>
  )
}
