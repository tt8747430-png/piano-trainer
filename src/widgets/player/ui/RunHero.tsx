import { Check, Star, RotateCcw } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '@piano/ui/lib'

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
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])
  return (
    <div className="flex flex-col items-center gap-2 text-center landscape-phone:flex-row landscape-phone:flex-wrap landscape-phone:justify-center landscape-phone:gap-x-3">
      <span
        aria-hidden
        className={cn(
          'grid size-24 place-items-center rounded-pill landscape-phone:size-11 [&_svg]:size-11 landscape-phone:[&_svg]:size-5',
          verdict === 'perfect'
            ? 'bg-paint-yellow text-on-paint-yellow'
            : verdict === 'good'
              ? 'bg-paint-grass text-on-paint-grass'
              : 'bg-muted text-muted-foreground',
        )}
      >
        <Verdict strokeWidth={2.4} className={verdict === 'perfect' ? 'fill-current' : undefined} />
      </span>
      <h1
        ref={heading}
        tabIndex={-1}
        className="mt-2 outline-none landscape-phone:mt-0 font-sans text-name leading-natural font-bold tracking-title text-balance"
      >
        {title}
      </h1>
      {children}
    </div>
  )
}
