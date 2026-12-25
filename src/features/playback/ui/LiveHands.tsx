import type { ComponentProps } from 'react'
import type { Midi } from '@/shared/lib/music'
import { PianoHands } from '@/shared/ui'
import { useLiveKeys, type LiveKeysOptions } from '../model/use-live-keys'

const NOTHING: ReadonlySet<Midi> = new Set()

export function LiveHands({
  held = NOTHING,
  onKeyPress,
  spacePedal,
  ...piano
}: Omit<ComponentProps<typeof PianoHands>, 'held' | 'onKeyPress' | 'onKeyRelease'> &
  Pick<LiveKeysOptions, 'onKeyPress' | 'spacePedal'> & {
    held?: ReadonlySet<Midi>
  }) {
  const keys = useLiveKeys({
    sounding: held,
    onKeyPress,
    ...(spacePedal === undefined ? {} : { spacePedal }),
  })
  return (
    <PianoHands
      {...piano}
      held={keys.down}
      onKeyPress={(key) => keys.play(key)}
      onKeyRelease={keys.letGo}
    />
  )
}
