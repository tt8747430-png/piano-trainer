import { Check, Star, RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'

const GOOD_RUN = 80

export function RunHero({
  accuracy,
  title,
  children,
}: {
  accuracy: number
  title: string
  children?: ReactNode
}) {
  const verdict = accuracy === 100 ? 'perfect' : accuracy >= GOOD_RUN ? 'good' : 'practice'
  const Verdict = verdict === 'perfect' ? Star : verdict === 'good' ? Check : RotateCcw
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <span
        aria-hidden
        className={cn(
          'grid size-24 place-items-center rounded-pill [&_svg]:size-11',
          verdict === 'perfect'
            ? 'bg-paint-yellow text-on-paint-yellow'
            : verdict === 'good'
              ? 'bg-paint-grass text-on-paint-grass'
              : 'bg-muted text-muted-foreground',
        )}
      >
        <Verdict strokeWidth={2.4} className={verdict === 'perfect' ? 'fill-current' : undefined} />
      </span>
      <h1 className="mt-2 font-sans text-name leading-natural font-bold tracking-title text-balance">
        {title}
      </h1>
      {children}
    </div>
  )
}
