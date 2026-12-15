'use client'

import * as React from 'react'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import { cn } from '@sim/emcn'

interface HoverCardProps {
  children: React.ReactNode
  openDelay?: number
  closeDelay?: number
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function HoverCard({
  children,
  openDelay = 120,
  closeDelay = 100,
  open: openProp,
  onOpenChange,
}: HoverCardProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const open = openProp ?? uncontrolledOpen
  const setOpen = onOpenChange ?? setUncontrolledOpen
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const schedule = (next: boolean, delay: number) => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(next), delay)
  }

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <span
        className='inline-flex'
        onMouseEnter={() => schedule(true, openDelay)}
        onMouseLeave={() => schedule(false, closeDelay)}
      >
        {children}
      </span>
    </PopoverPrimitive.Root>
  )
}

export const HoverCardTrigger = PopoverPrimitive.Trigger

export const HoverCardContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = 'center', sideOffset = 6, ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      className={cn('z-50 rounded-xl border p-3 shadow-lg outline-none', className)}
      {...props}
    />
  </PopoverPrimitive.Portal>
))
HoverCardContent.displayName = 'HoverCardContent'
