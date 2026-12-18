import type { Patterns } from '@/entities/pattern'
import { arrangePiece, changeTokens, keyText, sectionToken, type Piece } from '@/entities/piece'
import type { Performance } from '@/shared/lib/arrangement'
import { numeralText, sameKey, walkKeys, type Key, type Numeral } from '@/shared/lib/music'
import { PROGRESSION, type ProgressionChoice } from './progression-choice'

const line = (numerals: readonly Numeral[]): string =>
  numerals.map((numeral) => `${numeralText(numeral)}:4`).join(' ')

export function progressionSong(choice: ProgressionChoice): Piece {
  const keys: readonly Key[] = choice.walk ? walkKeys(choice.key, choice.walk) : [choice.key]
  const [first = choice.key] = keys
  return {
    id: 'progression',
    kind: 'song',
    title: '',
    key: keyText(first),
    meter: '4/4',
    tempo: PROGRESSION.tempo,
    pattern: choice.pattern,
    chordSize: { default: choice.chordSize, choosable: false },
    progression: keys.map((key, at) =>
      [
        sectionToken({ kind: 'part' }),
        ...(at > 0 && !sameKey(key, keys[at - 1] ?? key) ? changeTokens({ keyChange: key }) : []),
        line(choice.numerals),
      ].join(' '),
    ),
  }
}

export function arrangeProgression(choice: ProgressionChoice, patterns: Patterns): Performance {
  const song = progressionSong(choice)
  const [first = choice.key] = choice.walk ? walkKeys(choice.key, choice.walk) : [choice.key]
  return arrangePiece(
    song,
    {
      tonic: first.tonic,
      chordSize: choice.chordSize,
      tune: false,
      version: 'original',
      harmony: null,
      signature: true,
      chordSymbols: true,
      clef: null,
      pattern: choice.pattern,
      rh: choice.rh,
      lh: choice.lh,
      inversion: choice.inversion,
      nearest: choice.nearest,
    },
    patterns,
  )
}
