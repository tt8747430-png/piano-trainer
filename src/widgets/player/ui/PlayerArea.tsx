import { use, type ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { ChromeShownContext } from '../model/chrome-shown'

type PlayerAreaName = 'keys' | 'sheet' | 'status' | 'dock' | 'transport'

const ASIDE =
  'transition-[opacity,translate] duration-quick ease-out data-hidden:translate-y-2 data-hidden:opacity-0 motion-reduce:transition-none'

export function PlayerArea({
  area,
  className,
  children,
}: {
  area: PlayerAreaName
  className?: string
  children?: ReactNode
}) {
  const shown = use(ChromeShownContext)
  const hidden = area === 'dock' && !shown.dock
  return (
    <div
      data-area={area}
      data-hidden={hidden || undefined}
      inert={hidden}
      className={cn('min-w-0', area === 'dock' && ASIDE, className)}
    >
      {children}
    </div>
  )
}
