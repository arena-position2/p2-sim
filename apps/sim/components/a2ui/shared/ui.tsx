'use client'

import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@sim/emcn'
import { AuroraMarkdown } from '@/app/app-builder/aurora-markdown'
import { AURORA_UI } from '@/app/app-builder/aurora-ui'
import { initials, safeMediaUrl, safeUrl, text } from './coerce'
import { TONE, type Tone } from './tone'

/** The Aurora glass card every boxed atom sits in. */
export function AtomCard({
  title,
  subtitle,
  eyebrow,
  actions,
  footer,
  children,
  className,
  bodyClassName,
  style,
  as: Tag = 'section',
}: {
  title?: ReactNode
  subtitle?: ReactNode
  eyebrow?: ReactNode
  actions?: ReactNode
  footer?: ReactNode
  children?: ReactNode
  className?: string
  bodyClassName?: string
  style?: CSSProperties
  as?: 'section' | 'article' | 'div' | 'aside' | 'figure' | 'nav'
}) {
  const hasHeader = Boolean(title || subtitle || eyebrow || actions)
  return (
    <Tag
      data-a2ui-card=''
      className={cn(
        'aurora-g !rounded-2xl [[data-a2ui-card]_&]:!bg-[var(--aurora-panel-2)] [[data-a2ui-card]_&]:!shadow-none min-w-0 p-4 sm:p-5',
        className
      )}
      style={style}
    >
      {hasHeader ? (
        <header className='mb-3 flex min-w-0 flex-wrap items-start justify-between gap-3'>
          <div className='min-w-0'>
            {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
            {title ? <AtomTitle>{title}</AtomTitle> : null}
            {subtitle ? <Muted className='mt-0.5'>{subtitle}</Muted> : null}
          </div>
          {actions ? <div className='flex shrink-0 items-center gap-2'>{actions}</div> : null}
        </header>
      ) : null}
      <div className={cn('min-w-0', bodyClassName)}>{children}</div>
      {footer ? (
        <footer className='mt-3 border-[var(--aurora-line)] border-t pt-3'>{footer}</footer>
      ) : null}
    </Tag>
  )
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'mb-1 font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]',
        className
      )}
    >
      {children}
    </div>
  )
}

export function AtomTitle({
  children,
  className,
  as: Tag = 'h3',
}: {
  children: ReactNode
  className?: string
  as?: 'h2' | 'h3' | 'h4' | 'div'
}) {
  return (
    <Tag
      className={cn(
        'font-semibold text-[15px] text-[var(--aurora-text)] leading-snug tracking-[-0.01em]',
        className
      )}
    >
      {children}
    </Tag>
  )
}

export function Muted({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('text-[13px] text-[var(--aurora-text2)] leading-relaxed', className)}>
      {children}
    </p>
  )
}

/**
 * Converts benign inline HTML (that an LLM occasionally emits in card text) into clean Markdown while
 * stripping unsafe/raw tags and numeric emoji entities. Still rendered by ReactMarkdown (zero raw HTML).
 */
function normalizeRichText(raw: string): string {
  // Agents sometimes emit the two-character sequence \n instead of a real newline.
  const withNewlines = raw.includes('\\n') ? raw.replace(/\\n/g, '\n') : raw
  if (!withNewlines.includes('<') && !withNewlines.includes('&#')) return withNewlines
  return withNewlines
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(
      /<img\b[^>]*\bsrc\s*=\s*["'](https:\/\/[^"']+)["'][^>]*>/gi,
      (_m, src: string) => `\n\n![](${src})\n\n`
    )
    .replace(/<br\s*\/?>/gi, '  \n')
    .replace(/<(b|strong)\b[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
    .replace(/<(i|em)\b[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*')
    .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, '\n- $1')
    .replace(/<\/(p|div|h[1-6]|ul|ol)>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x?[0-9a-f]+;/gi, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Markdown body text. Payload text is never rendered as raw HTML. */
export function Rich({ value, className }: { value: unknown; className?: string }) {
  const markdown = normalizeRichText(text(value))
  if (!markdown) return null
  return (
    <AuroraMarkdown
      markdown={markdown}
      className={cn(
        'text-[13.5px] leading-relaxed [&>p:first-child]:mt-0 [&>p:last-child]:mb-0 [&>p]:my-1.5 [&>p]:text-inherit [&>p]:leading-inherit',
        className
      )}
    />
  )
}

export function Pill({
  tone = 'neutral',
  children,
  className,
  dot,
}: {
  tone?: Tone
  children: ReactNode
  className?: string
  dot?: boolean
}) {
  const t = TONE[tone]
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 truncate rounded-full border px-2 py-0.5 font-semibold text-[11px]',
        t.text,
        t.bg,
        t.border,
        className
      )}
    >
      {dot ? <span aria-hidden className={cn('size-1.5 shrink-0 rounded-full', t.dot)} /> : null}
      {children}
    </span>
  )
}

/** A horizontal progress bar from 0 to 100. */
export function Meter({
  value,
  color,
  className,
  label,
}: {
  value: number
  color?: string
  className?: string
  label?: string
}) {
  const width = Math.min(100, Math.max(0, value))
  return (
    <div
      role='progressbar'
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(width)}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-[var(--aurora-track)]', className)}
    >
      <div
        className='h-full rounded-full transition-[width] duration-700 ease-out'
        style={{ width: `${width}%`, background: color ?? 'var(--aurora-grad-primary)' }}
      />
    </div>
  )
}

export function Avatar({
  name,
  src,
  size = 36,
  className,
}: {
  name: unknown
  src?: unknown
  size?: number
  className?: string
}) {
  const image = safeMediaUrl(src)
  const label = text(name)
  return image ? (
    <img
      src={image}
      alt={label}
      width={size}
      height={size}
      className={cn('shrink-0 rounded-full object-cover', className)}
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      aria-label={label || undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-[image:var(--aurora-grad-primary)] font-semibold text-white',
        className
      )}
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.36) }}
    >
      {initials(label) || '?'}
    </span>
  )
}

/** A link or a button. Links only render for safe URLs; external ones open in a new tab. */
export function ActionLink({
  label,
  href,
  onClick,
  variant = 'secondary',
  className,
  disabled,
}: {
  label: ReactNode
  href?: unknown
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'tertiary'
  className?: string
  disabled?: boolean
}) {
  const classes = cn(
    variant === 'primary'
      ? AURORA_UI.buttonPrimary
      : variant === 'secondary'
        ? AURORA_UI.buttonSecondary
        : AURORA_UI.buttonTertiary,
    className
  )
  const url = safeUrl(href)
  if (url && url !== '#') {
    const external = /^https:/i.test(url)
    return (
      <a
        href={url}
        className={classes}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {label}
      </a>
    )
  }
  return (
    <button
      type='button'
      className={cn(classes, 'disabled:cursor-not-allowed disabled:opacity-45')}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  )
}

/** Label and value pairs in a two-column grid. */
export function KeyValues({
  rows,
  className,
}: {
  rows: Array<[ReactNode, ReactNode]>
  className?: string
}) {
  if (!rows.length) return null
  return (
    <dl
      className={cn(
        'grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-4 gap-y-2 text-[13px]',
        className
      )}
    >
      {rows.map(([label, value], index) => (
        <div key={index} className='contents'>
          <dt className='text-[var(--aurora-text3)]'>{label}</dt>
          <dd className='min-w-0 break-words text-[var(--aurora-text)]'>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Classes for one chip-style tab or segmented option. */
export function cnTab(on: boolean): string {
  return cn(AURORA_UI.tab, on && AURORA_UI.tabOn, 'cursor-pointer')
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <div className='rounded-xl border border-[var(--aurora-line2)] border-dashed px-4 py-6 text-center text-[13px] text-[var(--aurora-text3)]'>
      {children}
    </div>
  )
}

/** A large figure with a label, for stats and KPIs. */
export function Figure({
  value,
  label,
  hint,
  tone,
  className,
}: {
  value: ReactNode
  label?: ReactNode
  hint?: ReactNode
  tone?: Tone
  className?: string
}) {
  return (
    <div className={cn('min-w-0', className)}>
      {label ? (
        <div className='truncate font-medium text-[12px] text-[var(--aurora-text3)]'>{label}</div>
      ) : null}
      <div
        className={cn(
          'mt-0.5 truncate font-bold text-[26px] text-[var(--aurora-text)] leading-tight tracking-[-0.03em]',
          tone ? TONE[tone].text : undefined
        )}
      >
        {value}
      </div>
      {hint ? (
        <div className='mt-0.5 truncate text-[12px] text-[var(--aurora-text2)]'>{hint}</div>
      ) : null}
    </div>
  )
}

/** A safe https image with a fixed aspect, or nothing. */
export function MediaImage({
  src,
  alt,
  className,
  fit = 'cover',
}: {
  src: unknown
  alt?: unknown
  className?: string
  fit?: 'cover' | 'contain'
}) {
  const url = safeMediaUrl(src)
  if (!url) return null
  return (
    <span
      className={cn('relative block w-full overflow-hidden bg-[var(--aurora-inset)]', className)}
    >
      <img
        src={url}
        alt={text(alt)}
        loading='lazy'
        className={cn(
          'absolute inset-0 size-full',
          fit === 'cover' ? 'object-cover' : 'object-contain'
        )}
      />
    </span>
  )
}
