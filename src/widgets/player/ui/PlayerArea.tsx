import { use, useState, type ReactNode } from 'react'
import { THEME_ATTRIBUTE } from '@piano/tokens'
import { cn, LANDSCAPE_PHONE, useMediaQuery, useRootSize } from '@piano/ui/lib'
import { ChromeShownContext } from '../model/chrome-shown'
import { AREA_HOOK, type ScreenArea } from '@piano/ui'

type PlayerAreaName = Extract<ScreenArea, 'keys' | 'sheet' | 'status' | 'dock' | 'transport'>

const ASIDE =
  'transition-[opacity,translate] duration-quick ease-out data-hidden:translate-y-2 data-hidden:opacity-0'

const KEYS_ROOM = { block: '--player-keys' }
const STATUS_ROOM = { block: '--player-status' }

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
  const inBar = useMediaQuery(LANDSCAPE_PHONE) && area === 'status'
  const [drawn, setDrawn] = useState<HTMLDivElement | null>(null)
  useRootSize(area === 'keys' ? drawn : null, KEYS_ROOM)
  useRootSize(area === 'status' && !inBar ? drawn : null, STATUS_ROOM)
  return (
    <div
      ref={setDrawn}
      {...AREA_HOOK.on(area)}
      {...(inBar && { [THEME_ATTRIBUTE]: 'dark' })}
      data-hidden={hidden || undefined}
      inert={hidden}
      className={cn('min-w-0', area === 'dock' && ASIDE, className)}
    >
      {children}
    </div>
  )
}
