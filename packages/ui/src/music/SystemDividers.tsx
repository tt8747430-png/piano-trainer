import { SLOT_HOOK } from '../lib/dom-hooks'
import { BRACE_SPACES } from './score/size'

export type DividerSides = 'none' | 'left' | 'both'

const WIDTH = 3
const HEIGHT = 3.75

export interface Dividers {
  readonly sides: DividerSides
  readonly space: number
  readonly braced: boolean
}

export function SystemDividers({ sides, space, braced }: Dividers) {
  if (sides === 'none') return null
  const signs = sides === 'both' ? (['left', 'right'] as const) : (['left'] as const)
  return signs.map((side) => (
    <svg
      key={side}
      {...SLOT_HOOK.on('system-divider')}
      data-side={side}
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      width={WIDTH * space}
      height={HEIGHT * space}
      style={side === 'left' ? { left: braced ? BRACE_SPACES * space : 0 } : { right: 0 }}
      className={
        side === 'left'
          ? 'pointer-events-none absolute top-1/2 -translate-1/2 fill-current'
          : 'pointer-events-none absolute top-1/2 translate-x-1/2 -translate-y-1/2 fill-current'
      }
    >
      <path d="M0 3.75 3 1.75V1L0 3ZM0 2.75 3 .75V0L0 2Z" />
    </svg>
  ))
}
