import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { selectKeyboard, useSettings } from '@/entities/settings'
import { hasFinePointer } from '@/shared/lib'
import { rangeOf, type KeyRange, type Midi } from '@piano/music'
import { useLiveVoice, useSoundingKeys } from '@/shared/lib/services'
import { useShortcuts } from '@piano/ui/lib'
import { useHeldKeys } from '../use-held-keys'
import { useSpacePedal } from './use-space-pedal'
import { useTyping } from './use-typing'

export interface LiveKeysOptions {
  readonly onKeyPress?: ((key: Midi, typed: boolean) => void) | undefined
  readonly inView?: KeyRange | undefined
  readonly typing?: 'keys-and-pedal' | 'keys' | 'off' | undefined
}

export function useLiveKeys({
  sounding,
  onKeyPress,
  inView,
  typing: types = 'keys-and-pedal',
}: LiveKeysOptions & { readonly sounding: ReadonlySet<Midi> }) {
  const { typing } = useSettings(selectKeyboard)
  const live = useSoundingKeys('live')
  const held = useHeldKeys()
  const voice = useLiveVoice()
  const play = (key: Midi, typed = false) => {
    voice.down(key, [key])
    onKeyPress?.(key, typed)
  }
  const letGo = (key: Midi) => voice.up(key)
  const soundingRange = useMemo(() => rangeOf([...sounding, ...held]), [sounding, held])
  const typable = types !== 'off'
  const pedals = types === 'keys-and-pedal'
  const typingPlays = typable && typing && hasFinePointer()
  const typed = useTyping({
    enabled: typingPlays,
    onKey: (key) => play(key, true),
    onKeyUp: letGo,
    inView: inView ?? soundingRange,
  })
  useSpacePedal({ enabled: typingPlays && pedals })
  const { t } = useTranslation('common')
  useShortcuts(
    t('shortcuts.piano'),
    [
      { label: t('shortcuts.typing'), shown: ['A', '–', '’'] },
      { label: t('shortcuts.octave'), shown: ['Z', 'X'] },
      ...(pedals ? [{ label: t('shortcuts.pedal'), shown: ['Space'] }] : []),
    ],
    { enabled: typable && typing, scope: 'piano' },
  )
  const down = useMemo(
    () =>
      held.size === 0 && typed.held.size === 0 && live.size === 0
        ? sounding
        : new Set([...sounding, ...live, ...held, ...typed.held]),
    [sounding, live, held, typed.held],
  )
  return { play, letGo, down, letters: typed.letters, inView: typed.inView }
}
