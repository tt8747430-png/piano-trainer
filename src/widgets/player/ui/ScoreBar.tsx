import { use, type ReactNode } from 'react'
import { ChromeShownContext } from '../model/chrome-shown'
import { AREA_HOOK, ButtonPlaceContext } from '@piano/ui'

const GROUP = 'flex min-w-0 items-center gap-1 sm:gap-2'

export function ScoreBar({
  lead,
  middle,
  actions,
}: {
  lead: ReactNode
  middle?: ReactNode
  actions: ReactNode
}) {
  const { bar } = use(ChromeShownContext)
  return (
    <header
      {...AREA_HOOK.on('bar')}
      data-hidden={bar ? undefined : true}
      inert={!bar}
      className="score-bar min-w-0 transition-[opacity,translate] duration-quick ease-out data-hidden:-translate-y-2 data-hidden:opacity-0 motion-reduce:transition-none"
    >
      <ButtonPlaceContext value="score-bar">
        <div {...AREA_HOOK.on('lead')} className={GROUP}>
          {lead}
        </div>
        {middle ? <div {...AREA_HOOK.on('middle')}>{middle}</div> : null}
        <div {...AREA_HOOK.on('actions')} className={`${GROUP} justify-end`}>
          {actions}
        </div>
      </ButtonPlaceContext>
    </header>
  )
}
