import type { Draft } from '@/features/score-editor'
import type { TimeSignature } from '@/shared/lib/music'
import { drawnAs, notate, type NextLine, type Score, type TimedMusic } from '@/shared/lib/notation'
import { lineMusic, linesOf, oneLine, timeBeforeLine, type SheetLineBars } from './line-music'

export interface LineSheet {
  readonly line: SheetLineBars
  readonly music: TimedMusic
  readonly score: Score
  readonly timeBefore: TimeSignature | undefined
  readonly next: NextLine | undefined
}

export const untimed = (music: TimedMusic): TimedMusic => ({
  ...music,
  bars: music.bars.map(({ tempo: _, ...bar }) => bar),
})

const KEPT = 400

function lastUsed<T>(): (key: string, make: () => T) => T {
  const kept = new Map<string, T>()
  return (key, make) => {
    const value = kept.get(key) ?? make()
    kept.delete(key)
    kept.set(key, value)
    const [oldest] = kept.keys()
    if (kept.size > KEPT && oldest !== undefined) kept.delete(oldest)
    return value
  }
}

type LineCut =
  | { readonly across: true }
  | {
      readonly across?: false
      readonly room: number
      readonly widths: readonly number[]
      readonly most?: number
    }

export function createLineSheets(): (
  draft: Draft,
  cut?: LineCut,
  lyrics?: boolean,
  transposing?: boolean,
) => LineSheet[] {
  const scores = lastUsed<Score>()
  const sheets = lastUsed<LineSheet>()
  return (draft, cut, lyrics = true, transposing = false) => {
    const notated = (cut?.across ? oneLine(draft) : linesOf(draft, cut)).map((line) => {
      const music = lineMusic(draft, line, lyrics, transposing)
      const text = JSON.stringify(music)
      return { line, music, text, score: scores(text, () => notate(untimed(music))) }
    })
    const drawn = drawnAs(notated.flatMap(({ score }) => score.measures))
    let at = 0
    const written = notated.map((each) => {
      const measures = drawn.slice(at, (at += each.score.measures.length))
      if (measures.every((measure, i) => measure === each.score.measures[i])) return each
      const signs = measures.map((measure) => measure.drawn ?? '').join(',')
      return {
        ...each,
        score: scores(`${each.text} ${signs}`, () => ({ ...each.score, measures })),
      }
    })
    return written.map(({ line, music, text, score }, index) => {
      const timeBefore = timeBeforeLine(draft, line)
      const start = written[index + 1]?.score.measures[0]
      const next: NextLine | undefined = start
        ? { key: start.key, time: start.time, clefs: start.clefs }
        : undefined
      const key = `${JSON.stringify(line)} ${text} ${JSON.stringify(timeBefore)} ${JSON.stringify(next)}`
      return sheets(key, () => ({ line, music, score, timeBefore, next }))
    })
  }
}
