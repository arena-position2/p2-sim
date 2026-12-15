'use client'

import { cn } from '@sim/emcn'
import { CircleDot } from 'lucide-react'
import { DynamicIcon, type IconName, iconNames } from 'lucide-react/dynamic'
import { AURORA_ICONS } from '@/lib/app-builder/icons'

const LUCIDE_NAMES = new Set<string>(iconNames)

/** Material Symbols and common shorthand names the a2ui payloads use, mapped to their Lucide equivalents. */
const ALIASES: Record<string, string> = {
  add: 'plus',
  analytics: 'chart-column',
  arrow_back: 'arrow-left',
  arrow_forward: 'arrow-right',
  bar_chart: 'chart-column',
  bolt: 'zap',
  build: 'wrench',
  cancel: 'circle-x',
  chart: 'chart-column',
  check_circle: 'circle-check',
  close: 'x',
  cloud_upload: 'cloud-upload',
  code: 'code',
  dashboard: 'layout-dashboard',
  delete: 'trash-2',
  description: 'file-text',
  done: 'check',
  edit: 'pencil',
  email: 'mail',
  error: 'circle-alert',
  event: 'calendar',
  expand_more: 'chevron-down',
  expand_less: 'chevron-up',
  favorite: 'heart',
  groups: 'users',
  help: 'circle-help',
  home: 'house',
  insights: 'sparkles',
  lightbulb: 'lightbulb',
  link: 'link',
  location_on: 'map-pin',
  lock: 'lock',
  menu: 'menu',
  more_horiz: 'ellipsis',
  more_vert: 'ellipsis-vertical',
  notifications: 'bell',
  person: 'user',
  people: 'users',
  photo: 'image',
  rocket_launch: 'rocket',
  savings: 'piggy-bank',
  schedule: 'clock',
  school: 'graduation-cap',
  security: 'shield',
  settings: 'settings',
  shopping_cart: 'shopping-cart',
  speed: 'gauge',
  star: 'star',
  support: 'life-buoy',
  task_alt: 'circle-check',
  thumb_up: 'thumbs-up',
  thumb_down: 'thumbs-down',
  timeline: 'chart-line',
  trending_up: 'trending-up',
  trending_down: 'trending-down',
  verified: 'badge-check',
  visibility: 'eye',
  warning: 'triangle-alert',
  work: 'briefcase',
}

function lucideName(name: string): IconName | undefined {
  const raw = name.trim()
  const alias = ALIASES[raw.toLowerCase()]
  const kebab = (alias ?? raw)
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase()
  return LUCIDE_NAMES.has(kebab) ? (kebab as IconName) : undefined
}

/** Common emojis mapped to Lucide icon names so icons always render as crisp Lucide vectors, never ASCII/emoji glyphs. */
const EMOJI_TO_LUCIDE: Record<string, IconName> = {
  '✅': 'check-square',
  '☑️': 'check-square',
  '✔️': 'check',
  '✓': 'check',
  '📋': 'clipboard-list',
  '➕': 'plus',
  '+': 'plus',
  '✏️': 'pencil',
  '✏': 'pencil',
  '📝': 'file-pen-line',
  '🗑️': 'trash-2',
  '🗑': 'trash-2',
  '🔍': 'search',
  '🔎': 'search',
  '⚡': 'zap',
  '🔥': 'flame',
  '📊': 'bar-chart-3',
  '📈': 'trending-up',
  '📉': 'trending-down',
  '💡': 'lightbulb',
  '🔔': 'bell',
  '👤': 'user',
  '👥': 'users',
  '⚙️': 'settings',
  '⚙': 'settings',
  '🚀': 'rocket',
  '🔒': 'lock',
  '📅': 'calendar',
  '📧': 'mail',
  '✉️': 'mail',
  '💬': 'message-square',
  '⭐': 'star',
  '❤️': 'heart',
  '⚠️': 'triangle-alert',
  '⚠': 'triangle-alert',
  '❌': 'circle-x',
  '✕': 'x',
  '×': 'x',
  '🎯': 'target',
  '📁': 'folder',
  '💰': 'dollar-sign',
  '🛡️': 'shield',
  '🌐': 'globe',
  '🔄': 'refresh-cw',
  '→': 'arrow-right',
  '←': 'arrow-left',
  '↑': 'arrow-up',
  '↓': 'arrow-down',
}

/**
 * Renders a Lucide icon from a payload: Aurora icon names, Lucide names (kebab, snake or camel case),
 * Material Symbols aliases, or mapped emojis all resolve to Lucide vectors. Never renders raw ASCII/emoji glyphs.
 */
export function AtomIcon({
  name,
  className,
  size = 16,
}: {
  name: unknown
  className?: string
  size?: number
}) {
  const value = typeof name === 'string' ? name.trim() : ''
  if (!value) return null
  const emojiLucide = EMOJI_TO_LUCIDE[value] ?? EMOJI_TO_LUCIDE[value.replace(/\uFE0F/g, '')]
  if (emojiLucide) {
    return (
      <DynamicIcon
        aria-hidden
        name={emojiLucide}
        className={cn('shrink-0', className)}
        size={size}
        fallback={() => (
          <span className='inline-block shrink-0' style={{ width: size, height: size }} />
        )}
      />
    )
  }
  const Static = AURORA_ICONS[value]
  if (Static) return <Static aria-hidden className={cn('shrink-0', className)} size={size} />
  const dynamicName = lucideName(value)
  if (dynamicName) {
    return (
      <DynamicIcon
        aria-hidden
        name={dynamicName}
        className={cn('shrink-0', className)}
        size={size}
        fallback={() => (
          <span className='inline-block shrink-0' style={{ width: size, height: size }} />
        )}
      />
    )
  }
  return <CircleDot aria-hidden className={cn('shrink-0', className)} size={size} />
}
