import { useMemo, useState, type FocusEvent, type KeyboardEvent, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { midi, PIANO, type KeyRange, type Midi } from '@piano/music'
import { MIDI_HOOK } from '../../lib/dom-hooks'
import { elementIn } from '../../lib/elements'
import { useListFormat } from '../../lib/format-list'
import type { NamedKeys } from '../../lib/keyboard-choices'
import { PIANO_LAYOUT, type KeyGeometry } from '../keyboard-layout'
import { useNoteSpelling } from '../../lib/note-spelling'
import { useOctaveShift } from '../octave-shift'
import {
  keyDescription,
  keyLook,
  type KeyLook,
  type KeyStates,
  type KeyStateWords,
} from './key-look'
import { keyOf } from './key-of'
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
      right: t('keyState.right'),
      wrong: t('keyState.wrong'),
      missing: t('keyState.missing'),
      pedal: t('keyState.pedal'),
      played: t('keyState.played'),
      tonic: t('keyState.tonic'),
      lower: t('keyState.lower'),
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
    hands,
    flats,
  }: {
    readonly namedKeys: NamedKeys
    readonly letters: ReadonlyMap<Midi, string> | undefined
    readonly hands: boolean
    readonly flats: boolean
  },
): readonly PianoKey[] {
  const shift = useOctaveShift()
  const spell = useNoteSpelling()
  const names = useKeyNames(marks, flats)
  const words = useKeyWords()
  return useMemo(
    () =>
      PIANO_LAYOUT.keys.map((geometry) => {
        const key = geometry.midi
        const look = keyLook(
          key,
          { marks, selected, wrong, down },
          { namedKeys, letters, shift, spell, hands, flats },
        )
        return {
          geometry,
          name: names.get(key) ?? '',
          description: keyDescription(look, words),
          look,
          chosen: selected?.has(key),
        }
      }),
    [marks, selected, wrong, down, namedKeys, letters, shift, spell, hands, flats, names, words],
  )
}

export function useKeySteps(group: RefObject<HTMLElement | null>, { from, to }: KeyRange) {
  const [stop, setStop] = useState({ key: from, from, to })
  if (stop.from !== from || stop.to !== to)
    setStop({ key: stop.key >= from && stop.key <= to ? stop.key : from, from, to })
  const stopAt = (key: Midi) => setStop({ key, from, to })
  return {
    tabStop: stop.key,
    stopAt,
    onFocus(event: FocusEvent) {
      const key = keyOf(event.target)
      if (key !== null) stopAt(key)
    },
    onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const next = MOVES[event.key]?.(keyOf(event.target) ?? stop.key)
      if (next === undefined) return
      event.preventDefault()
      elementIn(group.current, MIDI_HOOK.is(next), HTMLButtonElement)?.focus()
    },
  }
}
