import type { PieceMusic } from '@/entities/piece'
import { chordSymbol, noteName, TICKS_PER_BEAT } from '@/shared/lib/music'
import { readDraft, type Draft, type DraftNote } from '../model/draft'
import { barsOf } from '../model/timeline'

export function draftOf(music: Partial<PieceMusic> = {}): Draft {
  const draft = readDraft({
    key: 'G',
    meter: '4/4',
    tempo: 90,
    pattern: 'r1',
    sections: [{ kind: 'verse', lines: ['G C'] }],
    ...music,
  })
  return music.hands === undefined ? { ...draft, hands: { rh: [], lh: [] } } : draft
}

export const oneStaff = (music: Partial<PieceMusic> = {}): Draft =>
  draftOf({ staves: [{ notes: 'r/1' }], ...music })

export const staffNotes = (draft: Pick<Draft, 'staves'>, place = 0): readonly DraftNote[] =>
  draft.staves[place]?.notes ?? []

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))

export function beats(ticks: number): string {
  const exact = ticks / TICKS_PER_BEAT
  const short = Number(exact.toFixed(4))
  if (Math.abs(short - exact) < 1e-9) return String(short).replace(/^(-?)0\./, '$1.')
  const divisor = gcd(Math.abs(ticks), TICKS_PER_BEAT)
  return `${ticks / divisor}:${TICKS_PER_BEAT / divisor}`
}

export const shape = (notes: readonly DraftNote[]): string[] =>
  notes.map(
    (n) =>
      `${noteName(n.spelled)}${Math.floor(n.midi / 12) - 1}@${beats(n.startTick)}/${beats(n.durationTicks)}`,
  )

export const form = (draft: Draft): string[][][] =>
  draft.sections.map((section) =>
    section.lines.map((line) =>
      line.map((bar) =>
        bar.chords.map((chord) => `${chordSymbol(chord.chord)}@${beats(chord.at)}`).join(' '),
      ),
    ),
  )

export const lengths = (draft: Draft): number[] =>
  barsOf(draft).map(({ bar }) => bar.ticks / TICKS_PER_BEAT)
