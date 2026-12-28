import { Check } from 'lucide-react'
import { cn } from './lib/cn'

export function CheckMark({ checked, className }: { checked: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      data-slot="check-mark"
      className={cn(
        'grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors duration-quick hover:duration-0 ease-out motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-90 motion-safe:duration-quick',
        checked
          ? 'border-transparent bg-chosen-solid text-chosen-solid-foreground'
          : 'border-input',
        className,
      )}
    >
      {checked ? <Check className="size-3.5" strokeWidth={3} /> : null}
    </span>
  )
}
