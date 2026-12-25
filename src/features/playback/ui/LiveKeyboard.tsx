import type { ComponentProps } from 'react'
import { selectKeyboard, useSettings } from '@/entities/settings'
import type { Midi } from '@/shared/lib/music'
import { useSoundingKeys } from '@/shared/lib/services'
import { PianoKeyboard } from '@/shared/ui'
import { useLiveKeys, type LiveKeysOptions } from '../model/use-live-keys'

const NOTHING: ReadonlySet<Midi> = new Set()

export function LiveKeyboard({
  keyPlays,
  onKeyPress,
  inView,
  spotlight = false,
  spacePedal,
  namesKeys = true,
  showsSound = true,
  sound,
  typable,
  height,
  ...keyboard
}: Omit<
  ComponentProps<typeof PianoKeyboard>,
  | 'down'
  | 'keySize'
  | 'swipe'
  | 'namedKeys'
  | 'markNotes'
  | 'letters'
  | 'height'
  | keyof LiveKeysOptions
> &
  LiveKeysOptions & {
    height?: number | undefined
    spotlight?: boolean
    namesKeys?: boolean
    showsSound?: boolean
    sound?: ReadonlySet<Midi> | undefined
  }) {
  const { namedKeys } = useSettings(selectKeyboard)
  const heard = useSoundingKeys(spotlight ? 'struck' : 'sounding')
  const keys = useLiveKeys({
    sounding: sound ?? (showsSound ? heard : NOTHING),
    keyPlays,
    onKeyPress,
    inView,
    ...(spacePedal === undefined ? {} : { spacePedal }),
    ...(typable === undefined ? {} : { typable }),
  })
  return (
    <PianoKeyboard
      {...keyboard}
      namedKeys={namesKeys || namedKeys === 'none' ? namedKeys : 'c'}
      inView={keys.inView}
      down={keys.down}
      letters={keys.letters}
      height={height}
      keyPlays={keyPlays}
      onKeyPress={(key) => keys.play(key)}
      onKeyRelease={keys.letGo}
    />
  )
}
