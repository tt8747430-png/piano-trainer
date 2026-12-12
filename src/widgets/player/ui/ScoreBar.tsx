import { use, type ReactNode } from 'react'
import { ChromeShownContext } from '../model/chrome-shown'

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
      data-area="bar"
      data-hidden={bar ? undefined : true}
      inert={!bar}
      className="score-bar min-w-0 transition-[opacity,translate] duration-quick ease-out data-hidden:-translate-y-2 data-hidden:opacity-0 motion-reduce:transition-none"
    >
      <div data-area="lead" className={GROUP}>
        {lead}
      </div>
      {middle ? <div data-area="middle">{middle}</div> : null}
      <div data-area="actions" className={`${GROUP} justify-end`}>
        {actions}
      </div>
    </header>
  )
}
