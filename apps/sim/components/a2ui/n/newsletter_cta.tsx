'use client'

import { type FormEvent, useState } from 'react'
import { CheckCircle2, Mail } from 'lucide-react'
import { AtomCard, type AtomProps, AtomTitle, Muted, pick, text, useAtomValue } from '../shared'

export default function NewsletterCta({ props, bindings, emit }: AtomProps<'newsletter_cta'>) {
  const headline = pick(props, 'headline', 'title', 'label') || 'Stay in the loop'
  const buttonLabel = text(props.button_label) || 'Subscribe'

  const [email, setEmailValue] = useAtomValue<string>(
    text(props.value) || undefined,
    bindings?.value,
    ''
  )
  const setEmail = (next: string) => {
    setEmailValue(next)
    emit('change')
  }
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.')
      return
    }
    setError(null)
    setSubscribedEmail(trimmed)
    emit('submit')
  }

  return (
    <AtomCard
      className='text-center'
      bodyClassName='mx-auto flex max-w-[28rem] flex-col items-center gap-3 py-2'
    >
      <div className='inline-flex size-10 items-center justify-center rounded-full bg-[var(--aurora-selected)] text-[var(--aurora-accent)]'>
        <Mail aria-hidden className='size-5' />
      </div>
      <AtomTitle className='text-[17px]'>{headline}</AtomTitle>

      {subscribedEmail ? (
        <div
          role='status'
          className='flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--aurora-done)]/30 bg-[var(--aurora-done-bg)] px-4 py-2.5 text-left text-[13px] text-[var(--aurora-done)]'
        >
          <span className='flex min-w-0 items-center gap-2 font-medium'>
            <CheckCircle2 aria-hidden className='size-4 shrink-0' />
            <span className='truncate'>Subscribed as {subscribedEmail}</span>
          </span>
          <button
            type='button'
            onClick={() => {
              setSubscribedEmail(null)
              setEmail('')
            }}
            className='shrink-0 cursor-pointer font-semibold text-[12px] underline hover:opacity-80'
          >
            Change
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className='flex w-full flex-col gap-2'>
          <div className='flex flex-col gap-2 sm:flex-row'>
            <label htmlFor='a2ui-newsletter-email' className='sr-only'>
              Email address
            </label>
            <input
              id='a2ui-newsletter-email'
              type='email'
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (error) setError(null)
              }}
              placeholder='you@example.com'
              className='min-w-0 flex-1 rounded-xl border border-[var(--aurora-line2)] bg-[var(--aurora-inset)] px-3.5 py-2 text-[14px] text-[var(--aurora-text)] placeholder:text-[var(--aurora-text3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            />
            <button
              type='submit'
              className='shrink-0 cursor-pointer rounded-xl bg-[image:var(--aurora-grad-primary)] px-5 py-2 font-semibold text-[13px] text-white shadow-[0_4px_14px_rgba(var(--aurora-glow),0.28)] transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
            >
              {buttonLabel}
            </button>
          </div>
          {error ? (
            <Muted className='text-left text-[12px] text-[var(--aurora-bad-text)]'>{error}</Muted>
          ) : null}
        </form>
      )}
    </AtomCard>
  )
}
