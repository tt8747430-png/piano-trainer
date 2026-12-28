import { useMemo, useState, type KeyboardEvent, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { midi, PIANO, type Midi } from '@piano/music'
import { MIDI_HOOK } from '../../lib/dom-hooks'
import { elementIn } from '../../lib/elements'
import { useListFormat } from '../../lib/format-list'
import type { NamedKeys } from '../../lib/keyboard-choices'
import { PIANO_LAYOUT, type KeyGeometry } from '../../lib/keyboard-layout'
import { useNoteSpelling } from '../../lib/note-spelling'
import { useOctaveShift } from '../octave-shift'
import {
  keyDescription,
  keyLook,
  type KeyLook,
  type KeyStates,
  type KeyStateWords,
} from './key-look'
import { useKeyNames } from './use-key-names'

export interface PianoKey {
  readonly geometry: KeyGeometry
  readonly name: string
  readonly description: string
  readonly look: KeyLook
  readonly chosen: boolean | undefined
}

const MOVES: Readonly<Partial<Record<string, (key: Midi) => Midi>>> = {
  ArrowLeft: (key) => midi(Math.max(PIANO.from, key - 1)),
  ArrowRight: (key) => midi(Math.min(PIANO.to, key + 1)),
  Home: () => PIANO.from,
  End: () => PIANO.to,
}

function useKeyWords(): KeyStateWords {
  const { t } = useTranslation('common')
  const list = useListFormat()
  return useMemo(
    () => ({
      list,
      wrong: t('keyState.wrong'),
      missing: t('keyState.missing'),
      pedal: t('keyState.pedal'),
      played: t('keyState.played'),
      finger: ({ hand, number }) => t(`keyState.finger.${hand}`, { number }),
      roles: {
        root: t('role.root'),
        '3rd': t('role.3rd'),
        '5th': t('role.5th'),
        '7th': t('role.7th'),
        '9th': t('role.9th'),
        '11th': t('role.11th'),
        '13th': t('role.13th'),
      },
    }),
    [t, list],
  )
}

export function usePianoKeys(
  { marks, selected, wrong, down }: KeyStates,
  {
    namedKeys,
    letters,
    fingers,
  }: {
    readonly namedKeys: NamedKeys
    readonly letters: ReadonlyMap<Midi, string> | undefined
    readonly fingers: boolean
  },
): readonly PianoKey[] {
  const shift = useOctaveShift()
  const spell = useNoteSpelling()
  const names = useKeyNames()
  const words = useKeyWords()
  return useMemo(
    () =>
      PIANO_LAYOUT.keys.map((geometry) => {
        const key = geometry.midi
        const look = keyLook(
          key,
          { marks, selected, wrong, down },
          { namedKeys, letters, shift, spell, fingers },
        )
        return {
          geometry,
          name: names.get(key) ?? '',
          description: keyDescription(look, words),
          look,
          chosen: selected?.has(key),
        }
      }),
    [marks, selected, wrong, down, namedKeys, letters, shift, spell, fingers, names, words],
  )
}

export function useKeySteps(group: RefObject<HTMLElement | null>, start: Midi) {
  const [tabStop, setTabStop] = useState<Midi>(start)
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const next = MOVES[event.key]?.(tabStop)
    if (next === undefined) return
    event.preventDefault()
    setTabStop(next)
    elementIn(group.current, MIDI_HOOK.is(next), HTMLButtonElement)?.focus()
  }
  return { tabStop, setTabStop, onKeyDown }
}
