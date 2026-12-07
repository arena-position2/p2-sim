'use client'

import { cn } from '@sim/emcn'
import circlePatternLoader from '@/app/(interfaces)/chat/components/message/components/circle-pattern-loader.gif'
import circlePatternLoaderWhite from '@/app/(interfaces)/chat/components/message/components/circle-pattern-loader-white.gif'
import { DEPLOYED_CHAT_TEXT_MUTED } from '@/app/(interfaces)/chat/constants'

/**
 * `html.dark` selects the GIF. Tailwind `dark:` loses to `hidden` under the
 * `:where()` variant, so the swap is a plain stylesheet keyed off that class.
 * The route loading shell sets the class from `?theme=` before this paints.
 */
const LOADER_THEME_CSS = `.deployed-loader-dark{display:none}html.dark .deployed-loader-light{display:none}html.dark .deployed-loader-dark{display:block}`

function LoaderGif({ size, alt }: { size: number; alt: string }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: LOADER_THEME_CSS }} />
      <img
        src={circlePatternLoader.src}
        alt={alt}
        width={size}
        height={size}
        className='deployed-loader-light mix-blend-multiply'
      />
      <img
        src={circlePatternLoaderWhite.src}
        alt=''
        width={size}
        height={size}
        className='deployed-loader-dark'
      />
    </>
  )
}

interface DeployedResponseLoaderProps {
  /**
   * Loader edge length in px.
   * Response waiting defaults to 48 (left-aligned with Thinking/Fetching label).
   * Page load overlays pass 160 (centered icon-only via parent wrapper).
   */
  size?: number
  className?: string
  /**
   * When true, show "Fetching..." instead of "Thinking...".
   * Labels are omitted for large page-load sizes (size > 48).
   */
  isStreaming?: boolean
}

/**
 * Loading indicator shown in deployed chat while waiting for an assistant response.
 * Light theme uses the colored GIF. Dark theme uses the same animation in white.
 */
export function DeployedResponseLoader({
  size = 48,
  className,
  isStreaming = false,
}: DeployedResponseLoaderProps) {
  const showLabel = size <= 48
  const label = isStreaming ? 'Fetching' : 'Thinking'

  return (
    <div className={cn('py-4', className)}>
      <div className={cn('flex items-center gap-2.5', size > 48 && 'justify-center')}>
        <LoaderGif size={size} alt={showLabel ? `${label}...` : 'Loading'} />
        {showLabel ? (
          <span className='font-medium text-sm' style={{ color: DEPLOYED_CHAT_TEXT_MUTED }}>
            {label}...
          </span>
        ) : null}
      </div>
    </div>
  )
}

/**
 * Compact inline loader for deployed chat streaming states (e.g. fetching references).
 */
export function DeployedInlineLoader({ label }: { label: string }) {
  return (
    <div
      className='mt-2 flex items-center gap-2.5 text-sm'
      style={{ color: DEPLOYED_CHAT_TEXT_MUTED }}
    >
      <LoaderGif size={24} alt='' />
      <span className='font-medium'>{label}</span>
    </div>
  )
}
