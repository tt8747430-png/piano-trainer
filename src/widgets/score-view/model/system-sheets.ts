import { bracketsOf, type Draft, type LayoutFormat } from '@/entities/piece'
import type { TimeSignature } from '@piano/music'
import {
  alteredBefore,
  drawnAs,
  type Measure,
  notate,
  type NamedCue,
  type NextSystem,
  type Score,
  type SystemRoom,
  type TimedMusic,
} from '@piano/music/notation'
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

const cuesFrom = (cues: readonly NamedCue[], opening: number): NamedCue[] =>
  cues.map((cue) => ({ ...cue, first: cue.first - opening, last: cue.last - opening }))

const opensInLine = ({ staves }: Measure): boolean =>
  Object.values(staves).some((voices) =>
    voices?.some(({ events: [first] }) => first?.kind === 'notes' && first.marks?.bracket),
  )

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
  | (SystemRoom & { readonly across?: false; readonly widths: readonly number[] })

export function createSystemSheets(): (
  draft: Draft,
  layout: LayoutFormat | undefined,
  cut?: SystemCut,
  lyrics?: boolean,
  transposing?: boolean,
  cues?: readonly NamedCue[],
) => SystemSheet[] {
  const scores = lastUsed<Score>()
  const sheets = lastUsed<SystemSheet>()
  return (draft, layout, cut, lyrics = true, transposing = false, cues = []) => {
    const brackets = bracketsOf(draft)
    const notated = (cut?.across ? oneSystem(draft, layout) : systemsOf(draft, layout, cut)).map(
      (system) => {
        const music = systemMusic(draft, layout, system, lyrics, transposing)
        const cued = cuesFrom(cues, system.bars[0]?.index ?? 0)
        const text = JSON.stringify([music, cued, brackets])
        const score = scores(text, () => notate(untimed(music), { cues: cued, brackets }))
        return { system, music, text, score }
      },
    )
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
      const before = written[index - 1]?.score
      const altered = before && alteredBefore(before, before.measures.length)
      const next: NextSystem | undefined = start
        ? {
            key: start.key,
            time: start.time,
            clefs: start.clefs,
            meterChange: start.meterChange,
            timeAnnounced: start.timeAnnounced,
            ...(opensInLine(start) ? { staves: start.staves } : {}),
          }
        : undefined
      const key = `${JSON.stringify(system)} ${text} ${JSON.stringify(timeBefore)} ${JSON.stringify(next)} ${JSON.stringify(altered)}`
      return sheets(key, () => ({
        system,
        music,
        score: altered ? { ...score, altered } : score,
        timeBefore,
        next,
      }))
    })
  }
}
