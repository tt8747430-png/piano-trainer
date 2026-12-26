import { LAPTOP, useMediaQuery } from '@/shared/lib'
import { midi, type Midi } from '@/shared/lib/music'
import type { ShownKeys } from '@/shared/ui'
import { LiveKeyboard } from './LiveKeyboard'

const MIDDLE_C = 60

export function ExampleKeys({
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
  const low = within.length > 0 ? Math.min(...within) : MIDDLE_C
  const high = Math.max(low, ...within)
  const from = midi(laptop ? low - 12 : low)
  const to = midi(Math.max(high, laptop ? low + 23 : low + 16))
  const inView = within.length > 0 ? { from: midi(low), to: midi(high) } : undefined
  return (
    <div className="overflow-hidden rounded-keys bg-key-black elevation-1">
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
