'use client'

import {
  type AtomProps,
  AtomTitle,
  clamp,
  entranceOf,
  num,
  pick,
  Reveal,
  Rich,
  text,
} from '../shared'

export default function ScrollTrigger({ props, children }: AtomProps<'scroll_trigger'>) {
  const title = text(props.title)
  const body = pick(props, 'text', 'content', 'body', 'description')
  const delayMs = clamp(num(props.delay, 0) * 1000, 0, 10000)
  const entrance = entranceOf(props.direction, 'up')

  if (!title && !body && !children) return null

  return (
    <Reveal entrance={entrance} delayMs={delayMs} className='my-2 flex min-w-0 flex-col gap-1.5'>
      {title ? <AtomTitle>{title}</AtomTitle> : null}
      {body ? <Rich value={body} /> : null}
      {children}
    </Reveal>
  )
}
