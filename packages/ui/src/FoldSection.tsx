import { Collapsible } from '@base-ui/react/collapsible'
import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from './lib/cn'

export function FoldChevron() {
  return (
    <ChevronDown
      aria-hidden
      strokeWidth={2.2}
      className="size-4.5 shrink-0 text-muted-foreground transition-transform duration-quick ease-out group-data-panel-open/fold:rotate-180 motion-reduce:transition-none"
    />
  )
}

export function FoldSection({
  title,
  label,
  open,
  onOpen,
  tag: Heading = 'h3',
  className,
  headClassName,
  bodyClassName,
  children,
}: {
  title: ReactNode
  label?: string | undefined
  open: boolean
  onOpen: (open: boolean) => void
  tag?: 'h2' | 'h3'
  className?: string
  headClassName?: string
  bodyClassName?: string
  children: ReactNode
}) {
  return (
    <Collapsible.Root
      open={open}
      onOpenChange={onOpen}
      render={<section aria-label={label} data-slot="fold-section" />}
      className={cn('flex flex-col', className)}
    >
      <Heading className="font-sans">
        <Collapsible.Trigger
          className={cn(
            'group/fold flex min-h-11 w-full items-center gap-2 text-start text-subhead leading-tight font-semibold text-foreground transition-colors duration-quick ease-out hover:bg-muted hover:duration-0 focus-visible:-outline-offset-3 large-text:py-1.5',
            headClassName,
          )}
        >
          <span className="flex min-w-0 flex-1 items-center gap-2 large-text:hyphens-long-words large-text:wrap-break-word">
            {title}
          </span>
          <FoldChevron />
        </Collapsible.Trigger>
      </Heading>
      <Collapsible.Panel
        className={cn(
          'flex flex-col transition-[opacity,translate] duration-quick ease-out data-ending-style:transition-none data-starting-style:-translate-y-1 data-starting-style:opacity-0 motion-reduce:transition-none',
          bodyClassName,
        )}
      >
        {children}
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
