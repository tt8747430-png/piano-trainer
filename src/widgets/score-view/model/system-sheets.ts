import { type Draft } from '@/entities/piece'
import type { TimeSignature } from '@/shared/lib/music'
import {
  drawnAs,
  notate,
  type NextSystem,
  type Score,
  type TimedMusic,
} from '@/shared/lib/notation'
import {
  systemMusic,
  systemsOf,
  oneSystem,
  timeBeforeSystem,
  type SystemBars,
} from './system-music'

export interface SystemSheet {
  readonly system: SystemBars
  readonly music: TimedMusic
  readonly score: Score
  readonly timeBefore: TimeSignature | undefined
  readonly next: NextSystem | undefined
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

type SystemCut =
  | { readonly across: true }
  | {
      readonly across?: false
      readonly room: number
      readonly widths: readonly number[]
      readonly most?: number
    }

export function createSystemSheets(): (
  draft: Draft,
  cut?: SystemCut,
  lyrics?: boolean,
  transposing?: boolean,
) => SystemSheet[] {
  const scores = lastUsed<Score>()
  const sheets = lastUsed<SystemSheet>()
  return (draft, cut, lyrics = true, transposing = false) => {
    const notated = (cut?.across ? oneSystem(draft) : systemsOf(draft, cut)).map((system) => {
      const music = systemMusic(draft, system, lyrics, transposing)
      const text = JSON.stringify(music)
      return { system, music, text, score: scores(text, () => notate(untimed(music))) }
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
    return written.map(({ system, music, text, score }, index) => {
      const timeBefore = timeBeforeSystem(draft, system)
      const start = written[index + 1]?.score.measures[0]
      const next: NextSystem | undefined = start
        ? { key: start.key, time: start.time, clefs: start.clefs }
        : undefined
      const key = `${JSON.stringify(system)} ${text} ${JSON.stringify(timeBefore)} ${JSON.stringify(next)}`
      return sheets(key, () => ({ system: system, music, score, timeBefore, next }))
    })
  }
}
