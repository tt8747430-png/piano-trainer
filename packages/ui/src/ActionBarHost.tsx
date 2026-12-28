import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { ActionBarContext } from './action-bar-context'
import { useRootSize } from './lib/use-root-size'

const ROOM = { block: '--action-bar-block', inline: '--action-bar-inline' }

export function ActionBarHost({ children }: { children: ReactNode }) {
  const [foot, setFoot] = useState<HTMLElement | null>(null)
  const [header, setHeader] = useState<HTMLElement | null>(null)
  const placeHeader = useCallback((placed: HTMLElement | null) => {
    if (!placed) return undefined
    setHeader(placed)
    return () => setHeader((was) => (was === placed ? null : was))
  }, [])
  const measureFoot = useRootSize(foot, ROOM)
  const slots = useMemo(
    () => ({ foot, header, placeHeader, measureFoot }),
    [foot, header, placeHeader, measureFoot],
  )
  return (
    <ActionBarContext.Provider value={slots}>
      {children}
      <div
        data-slot="action-bar-host"
        className="fixed inset-x-0 bottom-0 z-dock bg-card pb-(--nav-bar) has-[>:empty]:hidden landscape-phone:top-screen-bar landscape-phone:bottom-over-screen-footer landscape-phone:left-auto landscape-phone:pb-0 lg:right-side-panel lg:left-sidebar lg:group-data-[sidebar=collapsed]/main:left-sidebar-collapsed lg:group-data-[sidebar=focus]/main:left-0 print:hidden"
      >
        <div
          ref={setFoot}
          data-slot="action-bar-foot"
          className="vt-action-bar border-t border-border px-gutter py-2 landscape-phone:flex landscape-phone:h-full landscape-phone:flex-col landscape-phone:justify-end landscape-phone:overflow-y-auto landscape-phone:border-t-0 landscape-phone:border-l landscape-phone:pr-[max(0.5rem,env(safe-area-inset-right))] landscape-phone:pl-2"
        />
      </div>
    </ActionBarContext.Provider>
  )
}
