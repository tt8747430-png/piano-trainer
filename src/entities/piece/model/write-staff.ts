import type { StaffNote } from '@/shared/lib/arrangement'
import { TICKS_PER_BEAT, type Clef, type Tick } from '@/shared/lib/music'
import { beatsText } from './beats'
import { CLEF_TOKEN, voiceToken } from './parse-hands'
import { chordsOf, marksText, noteText } from './write-hands'

interface BarSpan {
  readonly startTick: Tick
  readonly ticks: Tick
}

interface Placed {
  readonly tick: Tick
  readonly order: number
  readonly text: string
}

function rests(from: Tick, to: Tick, bars: readonly BarSpan[]): { at: Tick; ticks: Tick }[] {
  if (from >= to) return []
  const cuts = bars.map((bar) => bar.startTick).filter((start) => start > from && start < to)
  return [from, ...cuts].map((at, i) => ({ at, ticks: (cuts[i] ?? to) - at }))
}

const chordText = (chord: readonly StaffNote[], first: StaffNote, at: boolean): string =>
  `${chord.map(noteText).join('+')}/${beatsText(first.durationTicks)}` +
  (at ? `@${beatsText(first.startTick + TICKS_PER_BEAT)}` : '') +
  marksText(first)

export function writeStaff(
  notes: readonly StaffNote[],
  bars: readonly BarSpan[],
  clefs: readonly (Clef | undefined)[] = [],
): string {
  const starts = new Set(bars.map((bar) => bar.startTick).filter((start) => start > 0))
  const placed: Placed[] = bars.flatMap((bar, i) => {
    const clef = clefs[i]
    return clef
      ? [
          {
            tick: bar.startTick,
            order: 0,
            text: `${CLEF_TOKEN}${clef}@${beatsText(bar.startTick + TICKS_PER_BEAT)}`,
          },
        ]
      : []
  })
  if (notes.length === 0)
    placed.push({ tick: 0, order: 1, text: `r/${beatsText(bars[0]?.ticks ?? 0)}` })
  let running: Tick = 0
  for (const chord of chordsOf(notes.filter((n) => n.voice === undefined))) {
    const [first] = chord
    if (!first) continue
    for (const rest of rests(running, first.startTick, bars))
      placed.push({ tick: rest.at, order: 1, text: `r/${beatsText(rest.ticks)}` })
    placed.push({
      tick: first.startTick,
      order: 1,
      text: chordText(chord, first, first.startTick < running),
    })
    running = first.startTick + first.durationTicks
  }
  for (const chord of chordsOf(notes.filter((n) => n.voice !== undefined))) {
    const [first] = chord
    if (!first?.voice) continue
    placed.push({
      tick: first.startTick,
      order: 2,
      text: `${voiceToken(first.voice)}${chordText(chord, first, true)}`,
    })
  }
  const tokens: string[] = []
  let barred: Tick = 0
  for (const each of placed.toSorted((a, b) => a.tick - b.tick || a.order - b.order)) {
    if (each.order < 2 && each.tick > barred && starts.has(each.tick)) {
      tokens.push('|')
      barred = each.tick
    }
    tokens.push(each.text)
  }
  return tokens.join(' ')
}
