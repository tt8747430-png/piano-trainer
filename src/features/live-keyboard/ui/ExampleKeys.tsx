import { LAPTOP, useMediaQuery } from '@/shared/lib'
import { midi, type Midi } from '@/shared/lib/music'
import type { ShownKeys } from '@/shared/ui'
import { LiveKeyboard } from './LiveKeyboard'

const MIDDLE_C = 60

export function ExampleKeys({
  shown,
  selected,
  wrong,
  onKeyPress,
}: {
  shown: ShownKeys
  selected?: ReadonlySet<Midi> | undefined
  wrong?: ReadonlySet<Midi> | undefined
  onKeyPress?: ((key: Midi) => void) | undefined
}) {
  const laptop = useMediaQuery(LAPTOP)
  const low = shown.keys.length > 0 ? Math.min(...shown.keys) : MIDDLE_C
  const from = midi(laptop ? low - 12 : low)
  const to = midi(laptop ? low + 23 : low + 16)
  return (
    <div className="overflow-hidden rounded-keys bg-key-black elevation-1">
      <LiveKeyboard
        range={{ from, to }}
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
