'use client'

import { type AtomProps, clamp, num, text } from '../shared'

const SIZE = [
  '',
  'text-[30px]',
  'text-[24px]',
  'text-[19px]',
  'text-[16px]',
  'text-[14px]',
  'text-[13px]',
]

export default function Heading({ props }: AtomProps<'heading'>) {
  const level = clamp(Math.round(num(props.level, 2)), 1, 6)
  const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  return (
    <Tag
      className={`${SIZE[level]} font-bold text-[var(--aurora-text)] leading-tight tracking-[-0.02em]`}
    >
      {text(props.text)}
    </Tag>
  )
}
