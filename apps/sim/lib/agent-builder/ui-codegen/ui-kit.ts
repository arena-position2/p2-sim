import type { StarterFile } from '@/lib/agent-builder/ui-codegen/starter'

/**
 * The component kit shipped in the starter's `src/components/ui`. Generated apps compose these instead of
 * styling raw elements, so every app gets the same polished, Sim-like look. Keep them dependency-free
 * beyond React, lucide-react and the `cn` helper, and free of template literals (this file embeds them in one).
 */

const BUTTON = `import { type ButtonHTMLAttributes, forwardRef, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-brand-fg shadow-brand hover:bg-brand-hover',
  secondary: 'bg-card text-fg shadow-card hover:bg-subtle',
  soft: 'bg-brand-soft text-brand hover:bg-brand/12',
  ghost: 'text-fg-secondary hover:bg-subtle hover:text-fg',
  danger: 'bg-danger text-white shadow-xs hover:bg-danger/90',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-[13px]',
  md: 'h-9 gap-2 rounded-[10px] px-3.5 text-sm',
  lg: 'h-11 gap-2 rounded-xl px-5 text-[15px]',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Shows a spinner and disables the button. */
  loading?: boolean
  /** A lucide icon element shown before the label. */
  icon?: ReactNode
  /** Square icon button; pass aria-label. */
  iconOnly?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, icon, iconOnly = false, className, children, disabled, type = 'button', ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center font-medium whitespace-nowrap',
        'transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.97]',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20',
        'disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
        VARIANTS[variant],
        SIZES[size],
        iconOnly && 'aspect-square px-0',
        className
      )}
      {...props}
    >
      {loading ? <Loader2 className="animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  )
})
`

const CARD = `import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Lifts on hover; use for clickable cards. */
  interactive?: boolean
}

export function Card({ className, interactive = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl bg-card shadow-card',
        interactive && 'cursor-pointer transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-elevated',
        className
      )}
      {...props}
    />
  )
}

export interface CardHeaderProps {
  title: ReactNode
  description?: ReactNode
  /** A lucide icon element shown in a tinted tile. */
  icon?: ReactNode
  actions?: ReactNode
  /** Draws a rule under the header; use when the content is a table or list. */
  divider?: boolean
  className?: string
}

export function CardHeader({ title, description, icon, actions, divider = false, className }: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-4 px-6 pt-5', divider ? 'border-b border-border/70 pb-4' : 'pb-1', className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon ? (
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/10 [&_svg]:size-[18px]">
            {icon}
          </div>
        ) : null}
        <div className="min-w-0 pt-0.5">
          <h2 className="truncate text-[15px] font-semibold tracking-tight text-fg">{title}</h2>
          {description ? <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{description}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-6 py-5', className)} {...props} />
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex items-center justify-end gap-2 rounded-b-2xl border-t border-border/70 bg-subtle/40 px-6 py-3.5', className)}
      {...props}
    />
  )
}
`

const FORM = `import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

const CONTROL =
  'w-full rounded-[10px] border border-border bg-card px-3.5 text-sm text-fg shadow-xs transition-[border-color,box-shadow] ' +
  'placeholder:text-muted/80 hover:border-border-strong focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/12 ' +
  'disabled:cursor-not-allowed disabled:bg-subtle disabled:text-muted aria-[invalid=true]:border-danger aria-[invalid=true]:ring-danger/15'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** A lucide icon shown inside the field on the left, e.g. Search. */
  icon?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ className, icon, ...props }, ref) {
  if (!icon) return <input ref={ref} className={cn(CONTROL, 'h-10', className)} {...props} />
  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted [&_svg]:size-4" aria-hidden>
        {icon}
      </span>
      <input ref={ref} className={cn(CONTROL, 'h-10 pl-9', className)} {...props} />
    </div>
  )
})

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className, rows = 4, ...props },
  ref
) {
  return <textarea ref={ref} rows={rows} className={cn(CONTROL, 'resize-y py-2.5 leading-relaxed', className)} {...props} />
})

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, options, placeholder, ...props },
  ref
) {
  return (
    <div className="relative">
      <select ref={ref} className={cn(CONTROL, 'h-10 appearance-none pr-9', className)} {...props}>
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
    </div>
  )
})

export interface CheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
  /** Accessible name, e.g. "Mark Buy milk as done". */
  label: string
  disabled?: boolean
  className?: string
}

/** A round completion checkbox for list rows. */
export function Checkbox({ checked, onChange, label, disabled, className }: CheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={(event) => {
        event.stopPropagation()
        onChange(!checked)
      }}
      className={cn(
        'flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 disabled:opacity-50',
        checked ? 'border-success bg-success text-white' : 'border-border-strong bg-card hover:border-brand',
        className
      )}
    >
      {checked ? <Check className="size-3 animate-scale-in" strokeWidth={3} aria-hidden /> : null}
    </button>
  )
}

export interface FieldProps {
  label: string
  htmlFor?: string
  hint?: ReactNode
  error?: string
  required?: boolean
  className?: string
  children: ReactNode
}

/** A labelled form row: label above, control, then hint or error below. */
export function Field({ label, htmlFor, hint, error, required, className, children }: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-fg">
        {label}
        {required ? <span className="ml-0.5 text-danger">*</span> : null}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="text-xs leading-relaxed text-muted">{hint}</p>
      ) : null}
    </div>
  )
}
`

const FEEDBACK = `import {
  createContext,
  type HTMLAttributes,
  type ReactNode,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react'
import { AlertTriangle, CheckCircle2, Info, Loader2, XCircle } from 'lucide-react'
import { cn } from '../../lib/utils'

type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger'

const BADGE_TONES: Record<Tone, string> = {
  neutral: 'bg-subtle text-fg-secondary ring-border',
  brand: 'bg-brand-soft text-brand ring-brand/15',
  success: 'bg-success-soft text-success ring-success/15',
  warning: 'bg-warning-soft text-warning ring-warning/15',
  danger: 'bg-danger-soft text-danger ring-danger/15',
}

const DOT_TONES: Record<Tone, string> = {
  neutral: 'bg-muted',
  brand: 'bg-brand',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone
  /** Leading status dot. */
  dot?: boolean
}

export function Badge({ tone = 'neutral', dot = false, className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset [&_svg]:size-3',
        BADGE_TONES[tone],
        className
      )}
      {...props}
    >
      {dot ? <span className={cn('size-1.5 rounded-full', DOT_TONES[tone])} aria-hidden /> : null}
      {children}
    </span>
  )
}

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('animate-pulse rounded-md bg-subtle-2', className)} {...props} />
}

/** A few lines of placeholder text while content loads. */
export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} className={cn('h-3.5', index === lines - 1 ? 'w-3/5' : 'w-full')} />
      ))}
    </div>
  )
}

export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-[13px] text-muted', className)} role="status">
      <Loader2 className="size-4 animate-spin" aria-hidden />
      {label}
    </span>
  )
}

const ALERT_TONES = {
  info: { box: 'border-brand/15 bg-brand-soft', icon: 'text-brand', Icon: Info },
  success: { box: 'border-success/15 bg-success-soft', icon: 'text-success', Icon: CheckCircle2 },
  warning: { box: 'border-warning/15 bg-warning-soft', icon: 'text-warning', Icon: AlertTriangle },
  danger: { box: 'border-danger/15 bg-danger-soft', icon: 'text-danger', Icon: XCircle },
} as const

export interface AlertProps {
  tone?: keyof typeof ALERT_TONES
  title: ReactNode
  children?: ReactNode
  action?: ReactNode
  className?: string
}

export function Alert({ tone = 'info', title, children, action, className }: AlertProps) {
  const style = ALERT_TONES[tone]
  return (
    <div className={cn('flex animate-fade-in items-start gap-3 rounded-xl border px-4 py-3', style.box, className)} role="alert">
      <style.Icon className={cn('mt-0.5 size-4 shrink-0', style.icon)} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-fg">{title}</p>
        {children ? <div className="mt-1 text-[13px] leading-relaxed break-words text-fg-secondary">{children}</div> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

export interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex animate-fade-in flex-col items-center justify-center px-6 py-14 text-center', className)}>
      {icon ? (
        <div className="mb-4 rounded-[20px] bg-brand-soft/70 p-2">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-card text-brand shadow-card [&_svg]:size-5">{icon}</div>
        </div>
      ) : null}
      <p className="text-[15px] font-semibold tracking-tight text-fg">{title}</p>
      {description ? <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}

export interface ToastInput {
  title: string
  description?: string
  tone?: 'success' | 'danger' | 'info'
}

interface ToastEntry extends ToastInput {
  id: number
}

const TOAST_ICONS = { success: CheckCircle2, danger: XCircle, info: Info } as const
const TOAST_ICON_TONES = { success: 'text-success', danger: 'text-danger', info: 'text-brand' } as const

const ToastContext = createContext<(toast: ToastInput) => void>(() => {})

/** Mounted once in main.tsx. Call useToast() anywhere to confirm an action. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([])
  const nextId = useRef(0)
  const push = useCallback((toast: ToastInput) => {
    nextId.current += 1
    const id = nextId.current
    setToasts((current) => [...current.slice(-2), { ...toast, id }])
    setTimeout(() => setToasts((current) => current.filter((entry) => entry.id !== id)), 3600)
  }, [])
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((toast) => {
          const tone = toast.tone ?? 'success'
          const Icon = TOAST_ICONS[tone]
          return (
            <div
              key={toast.id}
              role="status"
              className="pointer-events-auto flex max-w-md animate-slide-up items-start gap-3 rounded-xl bg-fg px-4 py-3 text-white shadow-elevated"
            >
              <Icon className={cn('mt-0.5 size-4 shrink-0', TOAST_ICON_TONES[tone])} aria-hidden />
              <div className="min-w-0">
                <p className="text-sm font-medium">{toast.title}</p>
                {toast.description ? <p className="mt-0.5 text-[13px] text-white/70">{toast.description}</p> : null}
              </div>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): (toast: ToastInput) => void {
  return useContext(ToastContext)
}
`

const OVERLAY = `import { type ReactNode, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Button } from './button'

export interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  children?: ReactNode
  /** Buttons, right aligned. Put the primary action last. */
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
}

const SIZES = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' } as const

/** A centered modal for create, edit and confirm flows. Escape and the backdrop close it. */
export function Dialog({ open, onClose, title, description, children, footer, size = 'md' }: DialogProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [open, onClose])

  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-40 flex items-end justify-center p-4 sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 animate-fade-in bg-fg/30 backdrop-blur-[3px]" onClick={onClose} aria-hidden />
      <div className={cn('relative flex max-h-[90vh] w-full animate-scale-in flex-col rounded-2xl bg-card shadow-elevated', SIZES[size])}>
        <div className="flex items-start justify-between gap-4 px-6 pt-6">
          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight text-fg">{title}</h2>
            {description ? <p className="mt-1 text-[13px] leading-relaxed text-muted">{description}</p> : null}
          </div>
          <Button variant="ghost" size="sm" iconOnly icon={<X />} aria-label="Close" onClick={onClose} className="-mt-1 -mr-2" />
        </div>
        {children ? <div className="overflow-y-auto px-6 py-5">{children}</div> : <div className="h-5" />}
        {footer ? (
          <div className="flex items-center justify-end gap-2 rounded-b-2xl border-t border-border/70 bg-subtle/40 px-6 py-3.5">{footer}</div>
        ) : null}
      </div>
    </div>,
    document.body
  )
}
`

const LAYOUT = `import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export interface AppShellProps {
  /** The app name, shown in the top bar and as the page heading. */
  title: string
  /** One or two sentences under the page heading. */
  description?: string
  /** A lucide icon element for the brand mark. */
  icon?: ReactNode
  /** Page-level actions beside the heading; the primary Button goes here. */
  actions?: ReactNode
  /** Sits under the heading, e.g. Tabs. */
  nav?: ReactNode
  /** A short label above the heading, e.g. "Workspace" or the signed-in email. */
  eyebrow?: ReactNode
  /** Right side of the top bar, e.g. an Avatar or a status Badge. */
  topBar?: ReactNode
  /**
   * Hides the page heading and makes the content a full-height flex column (the shell never scrolls),
   * for chat apps: give the thread \`min-h-0 flex-1 overflow-y-auto\` and the composer \`shrink-0\`.
   */
  compact?: boolean
  children: ReactNode
  /** Content width; "wide" for dashboards and tables. */
  width?: 'default' | 'wide' | 'narrow'
}

const WIDTHS = { narrow: 'max-w-3xl', default: 'max-w-5xl', wide: 'max-w-7xl' } as const

/** The page frame every app uses: a translucent top bar, a page heading, and a centered content column. */
export function AppShell({ title, description, icon, actions, nav, eyebrow, topBar, compact = false, children, width = 'default' }: AppShellProps) {
  return (
    <div className={compact ? 'flex h-dvh flex-col overflow-hidden' : 'min-h-screen'}>
      <header className="sticky top-0 z-30 shrink-0 border-b border-border/60 bg-card/70 backdrop-blur-xl">
        <div className={cn('mx-auto flex h-14 items-center justify-between gap-4 px-6', WIDTHS[width])}>
          <div className="flex min-w-0 items-center gap-2.5">
            {icon ? (
              <div className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-brand-gradient text-brand-fg shadow-brand [&_svg]:size-4">
                {icon}
              </div>
            ) : null}
            <span className="truncate text-sm font-semibold tracking-tight text-fg">{title}</span>
            {compact && description ? <span className="hidden truncate text-[13px] text-muted sm:inline">{description}</span> : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {compact ? actions : null}
            {topBar}
          </div>
        </div>
      </header>
      <main
        className={cn(
          'mx-auto w-full px-6',
          compact ? 'flex min-h-0 flex-1 flex-col pt-4 pb-4' : 'pt-10 pb-20',
          WIDTHS[width]
        )}
      >
        {compact ? null : (
          <div className="mb-8 flex animate-fade-in flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              {eyebrow ? <div className="mb-2 text-xs font-semibold tracking-wide text-brand uppercase">{eyebrow}</div> : null}
              <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-fg sm:text-[32px]">{title}</h1>
              {description ? <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-fg-secondary">{description}</p> : null}
            </div>
            {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
          </div>
        )}
        {nav ? <div className={compact ? 'mb-4 shrink-0' : 'mb-6'}>{nav}</div> : null}
        <div className={cn('flex animate-slide-up flex-col', compact ? 'min-h-0 flex-1 gap-4' : 'gap-6')}>
          {children}
        </div>
      </main>
    </div>
  )
}

export interface SectionProps {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
}

export function Section({ title, description, actions, children, className }: SectionProps) {
  return (
    <section className={cn('flex flex-col gap-3', className)}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-fg">{title}</h2>
          {description ? <p className="mt-0.5 text-[13px] text-muted">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
      {children}
    </section>
  )
}

export interface TabItem {
  id: string
  label: string
  icon?: ReactNode
  count?: number
}

export interface TabsProps {
  tabs: TabItem[]
  value: string
  onChange: (id: string) => void
  /** "segmented" is a pill control for filters; "underline" for page sections. */
  variant?: 'underline' | 'segmented'
  className?: string
}

export function Tabs({ tabs, value, onChange, variant = 'underline', className }: TabsProps) {
  const segmented = variant === 'segmented'
  return (
    <div
      className={cn(
        'flex overflow-x-auto',
        segmented ? 'inline-flex gap-1 rounded-xl bg-subtle p-1 ring-1 ring-border/60' : 'gap-5 border-b border-border',
        className
      )}
      role="tablist"
    >
      {tabs.map((tab) => {
        const active = tab.id === value
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              'flex items-center gap-1.5 text-[13px] font-medium whitespace-nowrap transition-all duration-150 [&_svg]:size-4',
              'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20',
              segmented
                ? cn('h-8 rounded-lg px-3', active ? 'bg-card text-fg shadow-card' : 'text-muted hover:text-fg')
                : cn('-mb-px border-b-2 py-2.5', active ? 'border-brand text-fg' : 'border-transparent text-muted hover:text-fg')
            )}
          >
            {tab.icon}
            {tab.label}
            {typeof tab.count === 'number' ? (
              <span
                className={cn(
                  'min-w-5 rounded-full px-1.5 text-center text-[11px] tabular-nums',
                  active ? 'bg-brand-soft text-brand' : 'bg-subtle-2 text-muted'
                )}
              >
                {tab.count}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

const STAT_TONES = {
  brand: 'bg-brand-soft text-brand',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-subtle text-fg-secondary',
} as const

export interface StatCardProps {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon?: ReactNode
  tone?: keyof typeof STAT_TONES
  className?: string
}

export function StatCard({ label, value, hint, icon, tone = 'brand', className }: StatCardProps) {
  return (
    <div className={cn('rounded-2xl bg-card p-5 shadow-card', className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-medium text-muted">{label}</p>
        {icon ? (
          <span className={cn('flex size-8 items-center justify-center rounded-[10px] [&_svg]:size-4', STAT_TONES[tone])}>{icon}</span>
        ) : null}
      </div>
      <p className="mt-2 text-[28px] leading-none font-semibold tracking-tight text-fg tabular-nums">{value}</p>
      {hint ? <p className="mt-2 text-xs text-muted">{hint}</p> : null}
    </div>
  )
}
`

const LIST = `import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export function List({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('divide-y divide-border/70 overflow-hidden rounded-2xl bg-card shadow-card', className)} role="list">
      {children}
    </div>
  )
}

export interface ListItemProps {
  /** A Checkbox, Avatar or icon tile. */
  leading?: ReactNode
  title: ReactNode
  description?: ReactNode
  /** Badges and small facts under the title. */
  meta?: ReactNode
  /** Ghost icon buttons; shown on hover on desktop, always on touch. */
  actions?: ReactNode
  /** Right-aligned value such as a date or amount. */
  trailing?: ReactNode
  /** Strikes through and mutes the title, e.g. a completed task. */
  done?: boolean
  onClick?: () => void
  /** Stagger index for the entrance animation. */
  index?: number
  className?: string
}

export function ListItem({ leading, title, description, meta, actions, trailing, done = false, onClick, index = 0, className }: ListItemProps) {
  return (
    <div
      role="listitem"
      onClick={onClick}
      style={{ animationDelay: Math.min(index, 8) * 30 + 'ms' }}
      className={cn(
        'group flex animate-slide-up items-start gap-3.5 px-5 py-4 transition-colors hover:bg-subtle/60',
        onClick && 'cursor-pointer',
        className
      )}
    >
      {leading ? <div className="pt-0.5">{leading}</div> : null}
      <div className="min-w-0 flex-1">
        <div className={cn('text-sm font-medium text-fg transition-colors', done && 'text-muted line-through decoration-border-strong')}>
          {title}
        </div>
        {description ? <div className="mt-0.5 line-clamp-2 text-[13px] leading-relaxed text-muted">{description}</div> : null}
        {meta ? <div className="mt-2 flex flex-wrap items-center gap-1.5">{meta}</div> : null}
      </div>
      {trailing ? <div className="shrink-0 pt-0.5 text-[13px] text-muted tabular-nums">{trailing}</div> : null}
      {actions ? (
        <div
          className="flex shrink-0 items-center gap-0.5 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
          onClick={(event) => event.stopPropagation()}
        >
          {actions}
        </div>
      ) : null}
    </div>
  )
}

function initials(name: string): string {
  const base = name.includes('@') ? name.split('@')[0] : name
  const parts = base.split(/[\\s._-]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?'
}

/** Initials in a brand-gradient circle; pass a name or an email. */
export function Avatar({ name, size = 'md', className }: { name: string; size?: 'sm' | 'md'; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-brand-gradient font-semibold text-brand-fg ring-2 ring-card',
        size === 'sm' ? 'size-7 text-[11px]' : 'size-9 text-xs',
        className
      )}
      title={name}
      aria-hidden
    >
      {initials(name)}
    </span>
  )
}
`

const DATA = `import { Fragment, type ReactNode } from 'react'
import { ExternalLink } from 'lucide-react'
import { cn } from '../../lib/utils'
import { EmptyState } from './feedback'

export interface Column<Row> {
  key: string
  header: string
  render?: (row: Row) => ReactNode
  align?: 'left' | 'right'
  className?: string
}

export interface DataTableProps<Row> {
  columns: Column<Row>[]
  rows: Row[]
  rowKey: (row: Row, index: number) => string
  onRowClick?: (row: Row) => void
  empty?: ReactNode
}

function cellText(value: unknown): ReactNode {
  if (value === null || value === undefined || value === '') return <span className="text-muted">-</span>
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

export function DataTable<Row>({ columns, rows, rowKey, onRowClick, empty }: DataTableProps<Row>) {
  if (rows.length === 0) return <>{empty ?? <EmptyState title="Nothing here yet" />}</>
  return (
    <div className="overflow-x-auto rounded-2xl bg-card shadow-card">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-border/70">
            {columns.map((column) => (
              <th
                key={column.key}
                className={cn(
                  'px-5 py-3 text-[11px] font-semibold tracking-wide whitespace-nowrap text-muted uppercase',
                  column.align === 'right' ? 'text-right' : 'text-left',
                  column.className
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {rows.map((row, index) => (
            <tr
              key={rowKey(row, index)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn('transition-colors hover:bg-subtle/60', onRowClick && 'cursor-pointer')}
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn('px-5 py-3.5 align-top text-fg', column.align === 'right' && 'text-right tabular-nums', column.className)}
                >
                  {column.render ? column.render(row) : cellText((row as Record<string, unknown>)[column.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const TICK = '\\u0060'
const INLINE = new RegExp('(\\\\*\\\\*[^*]+\\\\*\\\\*|' + TICK + '[^' + TICK + ']+' + TICK + '|\\\\[[^\\\\]]+\\\\]\\\\(https?:\\\\/\\\\/[^)\\\\s]+\\\\))', 'g')

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={index} className="font-semibold text-fg">{part.slice(2, -2)}</strong>
    }
    if (part.startsWith(TICK) && part.endsWith(TICK) && part.length > 2) {
      return <code key={index} className="rounded bg-subtle px-1 py-0.5 font-mono text-[0.85em]">{part.slice(1, -1)}</code>
    }
    const link = /^\\[([^\\]]+)\\]\\((https?:\\/\\/[^)\\s]+)\\)$/.exec(part)
    if (link) {
      return (
        <a key={index} href={link[2]} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 font-medium text-brand hover:underline">
          {link[1]}
          <ExternalLink className="size-3" aria-hidden />
        </a>
      )
    }
    return <Fragment key={index}>{part}</Fragment>
  })
}

/** Renders the Markdown agents usually reply with: headings, lists, code blocks, bold, code and links. */
export function Markdown({ text, className }: { text: string; className?: string }) {
  const lines = text.replace(/\\r\\n/g, '\\n').split('\\n')
  const blocks: ReactNode[] = []
  let index = 0
  while (index < lines.length) {
    const line = lines[index]
    const trimmed = line.trim()
    if (!trimmed) {
      index++
      continue
    }
    if (trimmed.startsWith(TICK.repeat(3))) {
      const code: string[] = []
      index++
      while (index < lines.length && !lines[index].trim().startsWith(TICK.repeat(3))) code.push(lines[index++])
      index++
      blocks.push(
        <pre key={blocks.length} className="overflow-x-auto rounded-xl bg-subtle p-4 font-mono text-xs leading-relaxed ring-1 ring-border/60">
          {code.join('\\n')}
        </pre>
      )
      continue
    }
    const heading = /^(#{1,4})\\s+(.*)$/.exec(trimmed)
    if (heading) {
      const size = heading[1].length <= 2 ? 'text-base' : 'text-sm'
      blocks.push(<h3 key={blocks.length} className={cn('font-semibold tracking-tight text-fg', size)}>{inline(heading[2])}</h3>)
      index++
      continue
    }
    if (/^([-*]|\\d+\\.)\\s+/.test(trimmed)) {
      const ordered = /^\\d+\\./.test(trimmed)
      const items: string[] = []
      while (index < lines.length && /^\\s*([-*]|\\d+\\.)\\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\\s*([-*]|\\d+\\.)\\s+/, ''))
        index++
      }
      const ListTag = ordered ? 'ol' : 'ul'
      blocks.push(
        <ListTag key={blocks.length} className={cn('flex flex-col gap-1 pl-5', ordered ? 'list-decimal' : 'list-disc', 'marker:text-muted')}>
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{inline(item)}</li>
          ))}
        </ListTag>
      )
      continue
    }
    const paragraph: string[] = []
    while (index < lines.length && lines[index].trim() && !/^(#{1,4}\\s|[-*]\\s|\\d+\\.\\s)/.test(lines[index].trim()) && !lines[index].trim().startsWith(TICK.repeat(3))) {
      paragraph.push(lines[index].trim())
      index++
    }
    blocks.push(<p key={blocks.length}>{inline(paragraph.join(' '))}</p>)
  }
  return <div className={cn('flex flex-col gap-3 text-sm leading-relaxed text-fg-secondary', className)}>{blocks}</div>
}

function humanize(key: string): string {
  const spaced = key.replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim()
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/**
 * A sensible default rendering for any workflow output: text becomes Markdown, a list of records becomes a
 * table, a record becomes labelled fields. Prefer purpose-built UI for the fields TASK.md describes; use this
 * for open-ended or nested parts.
 */
export function FormattedOutput({ value }: { value: unknown }) {
  if (value === null || value === undefined || value === '') {
    return <p className="text-[13px] text-muted">No output.</p>
  }
  if (typeof value === 'string') return <Markdown text={value} />
  if (typeof value === 'number' || typeof value === 'boolean') {
    return <p className="text-sm text-fg">{String(value)}</p>
  }
  if (Array.isArray(value)) {
    if (value.length > 0 && value.every(isRecord)) {
      const keys = [...new Set(value.flatMap((row) => Object.keys(row)))].slice(0, 8)
      return (
        <DataTable
          columns={keys.map((key) => ({ key, header: humanize(key) }))}
          rows={value}
          rowKey={(_, index) => String(index)}
        />
      )
    }
    return (
      <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-fg-secondary marker:text-muted">
        {value.map((item, index) => (
          <li key={index}>{typeof item === 'string' ? inline(item) : JSON.stringify(item)}</li>
        ))}
      </ul>
    )
  }
  if (isRecord(value)) {
    return (
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-[minmax(120px,max-content)_1fr]">
        {Object.entries(value).map(([key, entry]) => (
          <div key={key} className="contents">
            <dt className="text-[13px] font-medium text-muted">{humanize(key)}</dt>
            <dd className="min-w-0 text-sm text-fg">
              <FormattedOutput value={entry} />
            </dd>
          </div>
        ))}
      </dl>
    )
  }
  return <p className="text-sm text-fg">{String(value)}</p>
}
`

const INDEX = `export { Button, type ButtonProps } from './button'
export { Card, CardContent, CardFooter, CardHeader } from './card'
export { Alert, Badge, EmptyState, Skeleton, SkeletonText, Spinner, ToastProvider, useToast } from './feedback'
export { Checkbox, Field, Input, Select, type SelectOption, Textarea } from './form'
export { AppShell, Section, StatCard, type TabItem, Tabs } from './layout'
export { Avatar, List, ListItem } from './list'
export { Dialog } from './overlay'
export { type Column, DataTable, FormattedOutput, Markdown } from './data'
`

export const UI_KIT_FILES: readonly StarterFile[] = [
  { path: 'src/components/ui/button.tsx', content: BUTTON },
  { path: 'src/components/ui/card.tsx', content: CARD },
  { path: 'src/components/ui/form.tsx', content: FORM },
  { path: 'src/components/ui/feedback.tsx', content: FEEDBACK },
  { path: 'src/components/ui/overlay.tsx', content: OVERLAY },
  { path: 'src/components/ui/layout.tsx', content: LAYOUT },
  { path: 'src/components/ui/list.tsx', content: LIST },
  { path: 'src/components/ui/data.tsx', content: DATA },
  { path: 'src/components/ui/index.ts', content: INDEX },
]
