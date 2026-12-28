import type { ShownKeys } from '@piano/ui/music'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { isBlackKey, midi, type Midi } from '@piano/music'
import { LiveKeyboard } from './LiveKeyboard'

const MIDDLE_C = 60
const LAPTOP_SPAN = 35
const PHONE_SPAN = 16

export function ExampleKeyboard({
  shown,
  within = shown.keys,
  selected,
  wrong,
  onKeyPress,
}: {
  shown: ShownKeys
  within?: readonly Midi[] | undefined
  selected?: ReadonlySet<Midi> | undefined
  wrong?: ReadonlySet<Midi> | undefined
  onKeyPress?: ((key: Midi) => void) | undefined
}) {
  const laptop = useMediaQuery(LAPTOP)
  const lowest = midi(within.length > 0 ? Math.min(...within) : MIDDLE_C)
  const highest = midi(Math.max(lowest, ...within))
  const low = isBlackKey(lowest) ? lowest - 1 : lowest
  const high = isBlackKey(highest) ? highest + 1 : highest
  const beside = Math.max(0, Math.ceil((LAPTOP_SPAN - (high - low)) / 2))
  const from = midi(laptop ? low - beside : low)
  const to = midi(laptop ? high + beside : Math.max(high, low + PHONE_SPAN))
  const inView = within.length > 0 ? { from: midi(low), to: midi(high) } : undefined
  return (
    <div className="overflow-hidden rounded-card bg-key-black elevation-menu">
      <LiveKeyboard
        range={{ from, to }}
        inView={inView}
        fitInView={onKeyPress ? true : 'shown'}
        marks={shown.marks}
        selected={selected}
        wrong={wrong}
        onKeyPress={onKeyPress}
        showsSound={false}
        typable={false}
        spacePedal={false}
        height={laptop ? 155 : 101}
      />
    </div>
  )
}
