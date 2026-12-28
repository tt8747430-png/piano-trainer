import { Check } from 'lucide-react'
import { cn } from './lib/cn'

const HOLLOW = 0
const WHOLE = 1

export function NoteProgress({ share, current = false }: { share: number; current?: boolean }) {
  const filled = Math.min(Math.max(share, HOLLOW), WHOLE)
  const whole = filled === WHOLE
  return (
    <span
      aria-hidden
      data-slot="note-progress"
      className="grid size-11 shrink-0 place-items-center rounded-full bg-background"
    >
      <span
        className={cn(
          'grid h-7 w-9.5 -rotate-20 place-items-center rounded-[50%] border-[2.5px] border-current',
          whole
            ? 'bg-current text-tint-green-solid'
            : current
              ? 'text-primary'
              : filled > HOLLOW
                ? 'text-tint-green-solid'
                : 'text-muted-foreground/50',
        )}
        style={
          whole || filled === HOLLOW
            ? undefined
            : {
                backgroundImage: `linear-gradient(20deg, currentColor ${filled * 100}%, transparent 0)`,
              }
        }
      >
        {whole ? <Check strokeWidth={3} className="size-4.5 rotate-20 text-ink" /> : null}
      </span>
    </span>
  )
}
