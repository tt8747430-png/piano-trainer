import { keySignature, transposedKey } from '@piano/music'
import type { StaffLabels } from './mei'
import type { Measure, Score, ScoreVoice } from './types'
import { writtenTransposition } from './written-pitch'

type KeyPlace = Pick<Measure, 'key' | 'transpositions' | 'switches'>

const MEASURE_BASE = 60
const PER_ONSET = 21
const PER_ACCIDENTAL_COLUMN = 8
const LEAST_MEASURE = 95
const CHORD_CHAR = 10
const CHORD_GAP = 8
const CHORD_SLACK = 1.4
const SYLLABLE_CHAR = 11.5
const WORD_GAP = 10
const HYPHEN_GAP = 22
const SYSTEM_LEAD = 70
const PER_KEY_ACCIDENTAL = 14

const wordsWidth = (voice: ScoreVoice): number => {
  const verses: number[] = []
  for (const event of voice.events) {
    if (event.kind !== 'notes') continue
    event.lyrics?.forEach((syllable, verse) => {
      if (syllable)
        verses[verse] =
          (verses[verse] ?? 0) +
          syllable.text.length * SYLLABLE_CHAR +
          (syllable.hyphen ? HYPHEN_GAP : WORD_GAP)
    })
  }
  return verses.reduce((most, width) => Math.max(most, width), 0)
}

export function measureWidths(
  score: Score,
  scale = 1,
  chordSymbols = true,
  labels: StaffLabels = {},
  spreads: readonly number[] = [],
  leastChord = 0,
): number[] {
  return score.measures.map((measure, index) => {
    const columns = new Map<number, boolean>()
    for (const staff of score.staves) {
      for (const voice of measure.staves[staff] ?? []) {
        for (const event of voice.events) {
          if (event.kind === 'rest' && event.hidden) continue
          const accidental =
            event.kind === 'notes' && event.notes.some((note) => note.accidental !== null)
          columns.set(event.tick, (columns.get(event.tick) ?? false) || accidental)
        }
      }
    }
    const notes = [...columns.values()].reduce(
      (sum, accidental) => sum + PER_ONSET + (accidental ? PER_ACCIDENTAL_COLUMN : 0),
      MEASURE_BASE,
    )
    const spread = spreads[index] ?? 1
    const words = Math.max(
      0,
      ...score.staves.flatMap((staff) => (measure.staves[staff] ?? []).map(wordsWidth)),
    )
    const names = !chordSymbols
      ? 0
      : measure.chords.reduce(
          (sum, chord) =>
            sum + Math.max(chord.symbol.length * CHORD_CHAR + CHORD_GAP, leastChord / CHORD_SLACK),
          0,
        ) * CHORD_SLACK
    return (
      Math.max(LEAST_MEASURE * Math.min(1, spread), notes * spread, words, names / scale) +
      (index === 0 ? labelLead(labels) : 0)
    )
  })
}

const accidentalsAt = (score: Score, { key = score.key, ...opening }: KeyPlace): number =>
  Math.max(
    0,
    ...score.staves.map((staff) =>
      Math.abs(keySignature(transposedKey(key, writtenTransposition(score, opening, staff)))),
    ),
  )

export const systemLead = (score: Score, opening: KeyPlace = score.measures[0] ?? {}): number =>
  SYSTEM_LEAD + accidentalsAt(score, opening) * PER_KEY_ACCIDENTAL

const LABEL_CHAR = 10.5
const LABEL_GAP = { single: 10, piano: 22 } as const

const labelLead = (labels: StaffLabels): number =>
  Math.max(
    0,
    ...Object.entries(labels).map(([staff, name]) =>
      name === undefined
        ? 0
        : Math.max(...name.text.split(', ').map((line) => line.length)) * LABEL_CHAR +
          LABEL_GAP[staff === 'piano' ? 'piano' : 'single'],
    ),
  )
