import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { selectKeyboard, useSettings } from '@/entities/settings'
import { hasFinePointer } from '@/shared/lib'
import { rangeOf, type KeyRange, type Midi } from '@/shared/lib/music'
import { useLiveVoice, useSoundingKeys } from '@/shared/lib/services'
import { useShortcuts } from '@/shared/lib/shortcuts'
import { useHeldKeys } from '../use-held-keys'
import { useSpacePedal } from './use-space-pedal'
import { useTyping } from './use-typing'

const ALONE = (key: Midi): readonly Midi[] => [key]

export interface LiveKeysOptions {
  readonly keyPlays?: ((key: Midi) => readonly Midi[]) | undefined
  readonly onKeyPress?: ((key: Midi, typed: boolean) => void) | undefined
  readonly inView?: KeyRange | undefined
  readonly spacePedal?: boolean
  readonly typable?: boolean
}

export function useLiveKeys({
  sounding,
  keyPlays: plays = ALONE,
  onKeyPress,
  inView,
  spacePedal = true,
  typable = true,
}: LiveKeysOptions & { readonly sounding: ReadonlySet<Midi> }) {
  const { typing } = useSettings(selectKeyboard)
  const live = useSoundingKeys('live')
  const held = useHeldKeys()
  const voice = useLiveVoice()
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
  return { play, letGo, down, letters: typed.letters, inView: typed.inView }
}
