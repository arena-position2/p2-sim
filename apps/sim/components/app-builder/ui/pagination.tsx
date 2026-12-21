import type * as React from 'react'
import { cn } from '@sim/emcn'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function Pagination({ className, ...props }: React.ComponentPropsWithoutRef<'nav'>) {
  return <nav aria-label='pagination' className={cn('flex items-center', className)} {...props} />
}

export function PaginationContent({ className, ...props }: React.ComponentPropsWithoutRef<'ul'>) {
  return <ul className={cn('flex items-center gap-1', className)} {...props} />
}

export function PaginationItem({ className, ...props }: React.ComponentPropsWithoutRef<'li'>) {
  return <li className={className} {...props} />
}

export function PaginationPrevious({ className, ...props }: React.ComponentPropsWithoutRef<'a'>) {
  return (
    <a
      aria-label='Previous page'
      className={cn(
        'inline-flex h-8 items-center gap-1 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 font-medium text-xs hover:bg-[var(--aurora-glass3)] aria-disabled:pointer-events-none aria-disabled:opacity-40',
        className
      )}
      {...props}
    >
      <ChevronLeft className='size-3.5' />
      <span>Previous</span>
    </a>
  )
}

export function PaginationNext({ className, ...props }: React.ComponentPropsWithoutRef<'a'>) {
  return (
    <a
      aria-label='Next page'
      className={cn(
        'inline-flex h-8 items-center gap-1 rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 font-medium text-xs hover:bg-[var(--aurora-glass3)] aria-disabled:pointer-events-none aria-disabled:opacity-40',
        className
      )}
      {...props}
    >
      <span>Next</span>
      <ChevronRight className='size-3.5' />
    </a>
  )
}
