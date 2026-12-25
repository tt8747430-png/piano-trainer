import { notate, type Score, type TimedMusic } from '@/shared/lib/notation'
import { chordsMusic } from './chords-music'

export const BARS_A_LINE = 4

interface ChordLine {
  readonly from: number
  readonly count: number
  readonly music: TimedMusic
  readonly score: Score
}

export function chordLines(...[chords, options]: Parameters<typeof chordsMusic>): ChordLine[] {
  return Array.from({ length: Math.ceil(chords.length / BARS_A_LINE) }, (_, line) => {
    const from = line * BARS_A_LINE
    const shown = chords.slice(from, from + BARS_A_LINE)
    const music = chordsMusic(shown, options)
    return { from, count: shown.length, music, score: notate(music) }
  })
}
