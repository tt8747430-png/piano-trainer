import { useMemo, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { selectKeyboard, useSettings } from '@/entities/settings'
import { useHeldKeys } from '../use-held-keys'
import { rangeOf, type Midi } from '@/shared/lib/music'
import { hasFinePointer } from '@/shared/lib'
import { useLiveVoice, useSoundingKeys } from '@/shared/lib/services'
import { useShortcuts } from '@/shared/lib/shortcuts'
import { PianoKeyboard } from '@/shared/ui'
import { useSpacePedal } from '../model/use-space-pedal'
import { useTyping } from '../model/use-typing'

const ALONE = (key: Midi): readonly Midi[] => [key]
const NOTHING: ReadonlySet<Midi> = new Set()

export function LiveKeyboard({
  keyPlays,
  onKeyPress,
  inView,
  spotlight = false,
  spacePedal = true,
  namesKeys = true,
  showsSound = true,
  sound,
  typable = true,
  height,
  ...keyboard
}: Omit<
  ComponentProps<typeof PianoKeyboard>,
  'down' | 'keySize' | 'swipe' | 'namedKeys' | 'markNotes' | 'letters' | 'onKeyPress' | 'height'
> & {
  height?: number | undefined
  onKeyPress?: ((key: Midi, typed: boolean) => void) | undefined
  spotlight?: boolean
  spacePedal?: boolean
  namesKeys?: boolean
  showsSound?: boolean
  sound?: ReadonlySet<Midi> | undefined
  typable?: boolean
}) {
  const { typing, namedKeys } = useSettings(selectKeyboard)
  const settings = { namedKeys: namesKeys || namedKeys === 'none' ? namedKeys : ('c' as const) }
  const heard = useSoundingKeys(spotlight ? 'struck' : 'sounding')
  const sounding = sound ?? (showsSound ? heard : NOTHING)
  const live = useSoundingKeys('live')
  const held = useHeldKeys()
  const voice = useLiveVoice()
  const plays = keyPlays ?? ALONE
  const play = (key: Midi, typed = false) => {
    voice.down(key, plays(key))
    onKeyPress?.(key, typed)
  }
  const letGo = (key: Midi) => voice.up(key)
  const soundingRange = useMemo(() => rangeOf([...sounding, ...held]), [sounding, held])
  const typingPlays = typable && typing && hasFinePointer()
  const typed = useTyping({
    enabled: typingPlays,
    onKey: (key) => play(key, true),
    onKeyUp: letGo,
    inView: inView ?? soundingRange,
  })
  useSpacePedal({ enabled: typingPlays && spacePedal })
  const { t } = useTranslation('common')
  useShortcuts(
    t('shortcuts.piano'),
    [
      { label: t('shortcuts.typing'), shown: ['A', '–', '’'] },
      { label: t('shortcuts.octave'), shown: ['Z', 'X'] },
      ...(spacePedal ? [{ label: t('shortcuts.pedal'), shown: ['Space'] }] : []),
    ],
    { enabled: typable && typing, scope: 'piano' },
  )
  const down = useMemo(
    () =>
      held.size === 0 && typed.held.size === 0 && live.size === 0
        ? sounding
        : new Set([...sounding, ...live, ...held, ...[...typed.held].flatMap(plays)]),
    [sounding, live, held, typed.held, plays],
  )
  return (
    <PianoKeyboard
      {...keyboard}
      {...settings}
      inView={typed.inView}
      down={down}
      letters={typed.letters}
      height={height}
      keyPlays={keyPlays}
      onKeyPress={(key) => play(key)}
      onKeyRelease={letGo}
    />
  )
}
