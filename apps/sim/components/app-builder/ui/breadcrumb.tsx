import type * as React from 'react'
import { cn } from '@sim/emcn'
import { ChevronRight } from 'lucide-react'

export function Breadcrumb({ className, ...props }: React.ComponentPropsWithoutRef<'nav'>) {
  return <nav aria-label='breadcrumb' className={className} {...props} />
}

export function BreadcrumbList({ className, ...props }: React.ComponentPropsWithoutRef<'ol'>) {
  return <ol className={cn('flex flex-wrap items-center gap-1.5 text-sm', className)} {...props} />
}

export function BreadcrumbItem({ className, ...props }: React.ComponentPropsWithoutRef<'li'>) {
  return <li className={cn('inline-flex items-center gap-1.5', className)} {...props} />
}

export function BreadcrumbLink({ className, ...props }: React.ComponentPropsWithoutRef<'a'>) {
  return (
    <a className={cn('transition-colors hover:text-[var(--aurora-text)]', className)} {...props} />
  )
}

export function BreadcrumbPage({ className, ...props }: React.ComponentPropsWithoutRef<'span'>) {
  return <span aria-current='page' className={cn('font-medium', className)} {...props} />
}

export function BreadcrumbSeparator({ className, ...props }: React.ComponentPropsWithoutRef<'li'>) {
  return (
    <li aria-hidden className={cn('inline-flex items-center opacity-60', className)} {...props}>
      <ChevronRight className='size-3.5' />
    </li>
  )
}
