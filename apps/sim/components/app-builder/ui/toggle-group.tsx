'use client'

import * as React from 'react'
import { cn } from '@sim/emcn'

interface ToggleGroupContextValue {
  value: string
  onSelect: (next: string) => void
}

const ToggleGroupContext = React.createContext<ToggleGroupContextValue | null>(null)

interface ToggleGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: 'single'
  value?: string
  onValueChange?: (value: string) => void
}

export function ToggleGroup({
  value = '',
  onValueChange,
  className,
  children,
  ...props
}: ToggleGroupProps) {
  return (
    <ToggleGroupContext.Provider value={{ value, onSelect: (next) => onValueChange?.(next) }}>
      <div role='group' className={cn('inline-flex items-center', className)} {...props}>
        {children}
      </div>
    </ToggleGroupContext.Provider>
  )
}

interface ToggleGroupItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
}

export function ToggleGroupItem({ value, className, onClick, ...props }: ToggleGroupItemProps) {
  const ctx = React.useContext(ToggleGroupContext)
  const pressed = ctx?.value === value
  return (
    <button
      type='button'
      aria-pressed={pressed}
      data-state={pressed ? 'on' : 'off'}
      className={cn('cursor-pointer transition-colors', className)}
      onClick={(event) => {
        onClick?.(event)
        ctx?.onSelect(value)
      }}
      {...props}
    />
  )
}
