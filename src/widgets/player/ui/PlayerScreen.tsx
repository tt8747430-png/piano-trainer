import { useState, type ReactNode, type SyntheticEvent } from 'react'
import { cn } from '@piano/ui/lib'
import { useHiddenWhileReading } from '@/shared/lib'
import { ChromeShownContext } from '../model/chrome-shown'
import { dockTap } from '../model/tap-on-screen'
import { AREA_HOOK } from '@piano/ui'

export const SCORE_SCREEN =
  'player-screen min-h-0 flex-1 gap-x-3 pb-2 max-sm:gap-x-2 landscape-phone:gap-x-2 landscape-phone:pb-0'

export const SCORE_FOOT =
  '-mb-[env(safe-area-inset-bottom)] pb-0 landscape-phone:mb-0 [&>[data-area=keys]]:bg-card [&>[data-area=keys]]:keys-foot'

const onSheet = (event: SyntheticEvent) =>
  event.target instanceof Element && event.target.closest(AREA_HOOK.is('sheet')) !== null

export function PlayerScreen({
  aside = false,
  docked = false,
  children,
}: {
  aside?: boolean
  docked?: boolean
  children: ReactNode
}) {
  const { shown, setShown, show, reading } = useHiddenWhileReading()
  const [back, setBack] = useState(false)
  const [wasAside, setWasAside] = useState(aside)
  if (aside !== wasAside) {
    setWasAside(aside)
    setBack(false)
    if (!aside) setShown(true)
  }
  const bar = !aside || back
  const onMusic =
    <E extends SyntheticEvent>(handle: (event: E) => void) =>
    (event: E) => {
      if (onSheet(event)) handle(event)
    }
  return (
    <div
      className={cn(SCORE_SCREEN, docked && SCORE_FOOT)}
      onPointerDown={onMusic(reading.onPointerDown)}
      onPointerMove={onMusic(reading.onPointerMove)}
      onTouchStart={onMusic(reading.onTouchStart)}
      onTouchMove={onMusic(reading.onTouchMove)}
      onWheel={onMusic(reading.onWheel)}
      onClick={(event) => {
        const tap = event.target instanceof Element ? dockTap(event.target) : 'none'
        if (tap === 'show') show()
        else if (tap === 'toggle' && aside) {
          setBack(!bar)
          setShown(!bar)
        } else if (tap === 'toggle') setShown((was) => !was)
      }}
    >
      <ChromeShownContext value={{ dock: shown, bar }}>{children}</ChromeShownContext>
    </div>
  )
}
