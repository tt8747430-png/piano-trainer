import { barsOf, bracketsOf, type Draft, type LayoutFormat } from '@/entities/piece'
import type { TimeSignature } from '@piano/music'
import {
  alteredBefore,
  drawnAs,
  lastUsed,
  type Measure,
  notate,
  type NamedCue,
  type NextSystem,
  restingCues,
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

import type { MeasuredBars } from './sheet-measures'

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

const draftCues = (draft: Draft, cues: readonly NamedCue[]): NamedCue[] =>
  cues.length === 0
    ? []
    : restingCues(
        {
          bars: barsOf(draft).map(({ start }) => ({ startTick: start })),
          notes: draft.staves.flatMap(({ notes }, staff) =>
            notes.map(({ startTick, durationTicks }) => ({
              hand: 'staff',
              staff,
              startTick,
              durationTicks,
            })),
          ),
        },
        cues,
      )

function cuesOn(cues: readonly NamedCue[], { bars }: SystemBars): NamedCue[] {
  const opening = bars[0]?.index ?? 0
  return cues
    .map((cue) => ({ ...cue, first: cue.first - opening, last: cue.last - opening }))
    .filter(({ first, last }) => first < bars.length && last >= 0)
}

const opensInLine = ({ staves }: Measure): boolean =>
  Object.values(staves).some((voices) =>
    voices?.some(({ events: [first] }) => first?.kind === 'notes' && first.marks?.bracket),
  )

const KEPT = 400

type SystemCut =
  { readonly across: true } | (SystemRoom & MeasuredBars & { readonly across?: false })

export function createSystemSheets(): (
  draft: Draft,
  layout: LayoutFormat | undefined,
  cut?: SystemCut,
  lyrics?: boolean,
  transposing?: boolean,
  cues?: readonly NamedCue[],
) => SystemSheet[] {
  const scores = lastUsed<Score>(KEPT)
  const sheets = lastUsed<SystemSheet>(KEPT)
  return (draft, layout, cut, lyrics = true, transposing = false, cues = []) => {
    const brackets = bracketsOf(draft)
    const resting = draftCues(draft, cues)
    const notated = (cut?.across ? oneSystem(draft, layout) : systemsOf(draft, layout, cut)).map(
      (system) => {
        const music = systemMusic(draft, layout, system, lyrics, transposing)
        const cued = cuesOn(resting, system)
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
