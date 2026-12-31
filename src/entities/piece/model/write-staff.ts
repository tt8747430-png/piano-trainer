import type { StaffNote } from '@piano/music/arrangement'
import { TICKS_PER_BEAT, type Clef, type RestMarks, type Tick } from '@piano/music'
import { beatsText } from './beats'
import { CLEF_TOKEN, voiceToken } from './parse-hands'
import { chordsOf, heldTokens, marksText, noteText, restTokens, voiceRestText } from './write-hands'

interface BarSpan {
  readonly startTick: Tick
  readonly ticks: Tick
}

interface Placed {
  readonly tick: Tick
  readonly order: number
  readonly text: string
}

function rests(
  from: Tick,
  to: Tick,
  bars: readonly BarSpan[],
  marked: readonly RestMarks[],
): { readonly at: Tick; readonly text: string }[] {
  if (from >= to) return []
  const cuts = bars.map((bar) => bar.startTick).filter((start) => start > from && start < to)
  return [from, ...cuts].flatMap((at, i) => restTokens(at, cuts[i] ?? to, marked))
}

const chordText = (chord: readonly StaffNote[], first: StaffNote, at: boolean): string =>
  `${chord.map((n) => noteText(n, true)).join('+')}/${beatsText(first.durationTicks)}` +
  (at ? `@${beatsText(first.startTick + TICKS_PER_BEAT)}` : '') +
  marksText(first)

export function writeStaff(
  notes: readonly StaffNote[],
  bars: readonly BarSpan[],
  clefs: readonly (Clef | undefined)[] = [],
  allMarked: readonly RestMarks[] = [],
): string {
  const marked = allMarked.filter((rest) => rest.voice === undefined)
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
  const end = bars.reduce((most, bar) => Math.max(most, bar.startTick + bar.ticks), 0)
  if (notes.length === 0 && marked.length === 0)
    placed.push({ tick: 0, order: 1, text: `r/${beatsText(bars[0]?.ticks ?? 0)}` })
  else if (marked.length > 0 && notes.every((n) => n.voice !== undefined))
    for (const rest of rests(0, end, bars, marked))
      placed.push({ tick: rest.at, order: 1, text: rest.text })
  let running: Tick = 0
  for (const chord of chordsOf(notes.filter((n) => n.voice === undefined))) {
    const [first] = chord
    if (!first) continue
    for (const rest of rests(running, first.startTick, bars, marked))
      placed.push({ tick: rest.at, order: 1, text: rest.text })
    placed.push({
      tick: first.startTick,
      order: 1,
      text: chordText(chord, first, first.startTick < running),
    })
    running = first.startTick + first.durationTicks
  }
  if (running > 0 && marked.some((rest) => rest.startTick >= running))
    for (const rest of rests(running, end, bars, marked))
      placed.push({ tick: rest.at, order: 1, text: rest.text })
  for (const held of heldTokens(
    notes.filter((n) => n.voice === undefined),
    marked,
  ))
    placed.push({ tick: held.at, order: 2, text: held.text })
  for (const rest of allMarked)
    if (rest.voice !== undefined)
      placed.push({
        tick: rest.startTick,
        order: 2,
        text: voiceRestText(rest, rest.voice),
      })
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
