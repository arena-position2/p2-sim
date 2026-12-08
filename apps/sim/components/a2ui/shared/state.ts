'use client'

import { useState } from 'react'
import { useBoundProp } from '@json-render/react'

/**
 * An input atom's value. With a `$bindState`/`$bindItem` binding it reads and writes the json-render state
 * store; without one it keeps local state seeded from the prop, so the control still works in a static page.
 */
export function useAtomValue<T>(
  propValue: T | null | undefined,
  bindingPath: string | undefined,
  initial: T
): [T, (value: T) => void] {
  const [bound, setBound] = useBoundProp<T>(propValue ?? undefined, bindingPath)
  const [local, setLocal] = useState<T>(propValue ?? initial)
  return bindingPath ? [bound ?? initial, setBound] : [local, setLocal]
}
