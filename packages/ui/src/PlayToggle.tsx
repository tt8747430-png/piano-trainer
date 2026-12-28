import { Square } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from './lib/cn'
import { Button } from './primitives/button'

export function PlayToggle({
  playing,
  className,
  children,
  ...props
}: { playing: boolean } & Omit<ComponentProps<typeof Button>, 'variant' | 'aria-pressed'>) {
  return (
    <Button
      variant="outline"
      aria-pressed={playing}
      className={cn(
        'relative aria-pressed:border-play aria-pressed:bg-play aria-pressed:text-play-foreground aria-pressed:[--lip:var(--play-lip)] aria-pressed:hover:bg-play-hover',
        className,
      )}
      {...props}
    >
      {playing ? (
        <Square aria-hidden className="absolute top-1.5 right-1.5 size-3 fill-current" />
      ) : null}
      {children}
    </Button>
  )
}
