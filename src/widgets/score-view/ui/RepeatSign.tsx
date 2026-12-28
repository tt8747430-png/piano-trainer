import { cn } from '@piano/ui/lib'

export function RepeatSign({ side }: { side: 'start' | 'end' }) {
  return (
    <span
      aria-hidden
      data-repeat={side}
      className={cn(
        'pointer-events-none absolute inset-y-0 flex items-center gap-0.5',
        side === 'start' ? 'start-0' : 'end-0 flex-row-reverse',
      )}
    >
      <span className="h-full w-1 bg-foreground" />
      <span className="h-full w-0.5 bg-foreground" />
      <span className="flex flex-col gap-2">
        <span className="size-1 rounded-full bg-foreground" />
        <span className="size-1 rounded-full bg-foreground" />
      </span>
    </span>
  )
}
