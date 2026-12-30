import type { ReactNode } from 'react'
import { cn } from './lib/cn'

const ON_LAPTOP = {
  scrolls: '',
  six: 'lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-6 lg:overflow-visible lg:px-0',
  fit: 'lg:mx-0 lg:grid lg:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] lg:gap-4 lg:overflow-visible lg:px-0',
} as const

export function Shelf({
  laptop = 'scrolls',
  children,
}: {
  laptop?: keyof typeof ON_LAPTOP
  children: ReactNode
}) {
  return (
    <ul
      data-slot="shelf"
      className={cn(
        '-mx-gutter -my-1.5 flex snap-x snap-mandatory scroll-px-gutter gap-3 overflow-x-auto px-gutter py-1.5 scrollbar-none',
        ON_LAPTOP[laptop],
      )}
    >
      {children}
    </ul>
  )
}

export function ShelfItem({ className, children }: { className?: string; children: ReactNode }) {
  return <li className={cn('flex-none snap-start', className)}>{children}</li>
}
