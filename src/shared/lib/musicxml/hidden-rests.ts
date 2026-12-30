import type { NoteMarks, Tick } from '@piano/music'

interface Stretch {
  readonly from: Tick
  readonly to: Tick
}

interface InVoice {
  readonly staff: number
  readonly voice: string
  readonly startTick: Tick
  readonly durationTicks: Tick
}

export interface Silence extends InVoice {
  readonly hidden: boolean
}

export interface HiddenRest extends InVoice {
  readonly marks: NoteMarks
}

const HIDDEN: NoteMarks = { hidden: ['rest'] }
export const ANY_VOICE = ''

const stretchOf = ({ startTick, durationTicks }: InVoice): Stretch => ({
  from: startTick,
  to: startTick + durationTicks,
})
const meet = (a: Stretch, b: Stretch) => a.from < b.to && b.from < a.to

function gapsOf(bar: Stretch, filled: readonly Stretch[]): Stretch[] {
  const gaps: Stretch[] = []
  let at = bar.from
  for (const { from, to } of filled.toSorted((a, b) => a.from - b.from)) {
    if (from > at) gaps.push({ from: at, to: Math.min(from, bar.to) })
    at = Math.max(at, to)
  }
  if (at < bar.to) gaps.push({ from: at, to: bar.to })
  return gaps
}

function inBars<T extends InVoice>(bars: readonly Stretch[], parts: readonly T[]) {
  const found = new Map<string, T[]>()
  for (const part of parts) {
    const span = stretchOf(part)
    const first = bars.findIndex((bar) => span.from < bar.to)
    if (first < 0) continue
    for (const [i, bar] of bars.slice(first).entries()) {
      if (bar.from >= span.to) break
      const key = `${part.staff} ${first + i}`
      found.set(key, [...(found.get(key) ?? []), part])
    }
  }
  return (staff: number, at: number) => found.get(`${staff} ${at}`) ?? []
}

export function hiddenRests(
  bars: readonly Stretch[],
  notes: readonly InVoice[],
  silences: readonly Silence[],
): HiddenRest[] {
  const notesIn = inBars(bars, notes)
  const silencesIn = inBars(bars, silences)
  const staves = [...new Set([...notes, ...silences].map(({ staff }) => staff))]
  return staves.flatMap((staff) =>
    bars.flatMap((bar, at) => {
      const sounding = notesIn(staff, at)
      const silent = silencesIn(staff, at)
      const hiddenAt = ({ from, to }: Stretch, voice: string): HiddenRest => ({
        staff,
        voice,
        startTick: from,
        durationTicks: to - from,
        marks: HIDDEN,
      })
      if (sounding.length === 0)
        return silent.length > 0 && silent.every(({ hidden }) => hidden)
          ? [hiddenAt(bar, ANY_VOICE)]
          : []
      return [...new Set(sounding.map(({ voice }) => voice))].flatMap((voice) => {
        const own = sounding.filter((n) => n.voice === voice)
        const others = sounding.filter((n) => n.voice !== voice)
        const rests = silent.filter((rest) => rest.voice === voice)
        const shown = [...own, ...rests.filter(({ hidden }) => !hidden)]
        const unseen = [...others, ...rests.filter(({ hidden }) => hidden)]
        return gapsOf(bar, shown.map(stretchOf))
          .filter((gap) => unseen.some((part) => meet(gap, stretchOf(part))))
          .map((gap) => hiddenAt(gap, voice))
      })
    }),
  )
}
