import type { PlacedNote } from '@piano/music/arrangement'
import {
  HAND_IDS,
  MOMENT_SPAN_MS,
  withMoment,
  type HistoryStore,
  type PieceMusic,
  readDraft,
  type Draft,
} from '@/entities/piece'
import { isRecord, sameValue } from '@/shared/lib'
import type { Tick } from '@piano/music'

export interface DraftChanges {
  readonly added: number
  readonly removed: number
  readonly bars: readonly number[]
}

function barStarts(draft: Draft): Tick[] {
  const starts: Tick[] = []
  let at = 0
  for (const section of draft.sections)
    for (const system of section.systems)
      for (const bar of system) {
        starts.push(at)
        at += bar.ticks
      }
  return starts
}

const barOf = (starts: readonly Tick[], tick: Tick): number => {
  let bar = 0
  while (bar + 1 < starts.length && (starts[bar + 1] ?? Infinity) <= tick) bar += 1
  return bar
}

function noteWords(draft: Draft): Map<string, Tick> {
  const words = new Map<string, Tick>()
  const add = (place: string, notes: readonly PlacedNote[]) => {
    for (const note of notes) {
      const word = `${place} ${note.startTick} ${note.midi} ${note.durationTicks}`
      let same = 1
      while (words.has(`${word} ${same}`)) same += 1
      words.set(`${word} ${same}`, note.startTick)
    }
  }
  draft.staves.forEach((staff, place) => add(`s${place}`, staff.notes))
  add('rh', draft.hands.rh)
  add('lh', draft.hands.lh)
  return words
}

const inKeyOrder = (_: string, value: unknown): unknown =>
  isRecord(value)
    ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)))
    : value

const wordOf = (value: object): string => JSON.stringify(value, inKeyOrder)

function placedWords(draft: Draft): Map<string, Tick> {
  const words = new Map<string, Tick>()
  const add = (place: string, each: object, tick: Tick) =>
    words.set(`${place} ${wordOf(each)}`, tick)
  draft.staves.forEach((staff, at) => {
    for (const note of staff.notes) add(`s${at}`, note, note.startTick)
  })
  for (const hand of HAND_IDS) {
    for (const note of draft.hands[hand]) add(hand, note, note.startTick)
    for (const note of draft.ossia?.[hand] ?? []) add(`ossia ${hand}`, note, note.startTick)
  }
  for (const span of draft.spans) add('span', span, span.from)
  for (const rest of draft.rests) add('rest', rest, rest.startTick)
  for (const event of draft.pedal) add('pedal', event, event.tick)
  return words
}

const barWords = (draft: Draft): string[] =>
  draft.sections.flatMap((section) => section.systems.flat().map(wordOf))

const missingFrom = <Value>(
  words: ReadonlyMap<string, Value>,
  other: ReadonlyMap<string, Value>,
): Value[] => [...words].flatMap(([word, value]) => (other.has(word) ? [] : [value]))

export function draftChanges(before: Draft, after: Draft): DraftChanges {
  const [was, now] = [noteWords(before), noteWords(after)]
  const [placedWas, placedNow] = [placedWords(before), placedWords(after)]
  const starts = barStarts(after)
  const ticks = [...missingFrom(placedNow, placedWas), ...missingFrom(placedWas, placedNow)]
  const bars = new Set(ticks.map((tick) => barOf(starts, tick)))
  const barsWere = barWords(before)
  barWords(after).forEach((bar, at) => {
    if (bar !== barsWere[at]) bars.add(at)
  })
  return {
    added: missingFrom(now, was).length,
    removed: missingFrom(was, now).length,
    bars: [...bars].sort((a, b) => a - b),
  }
}

export function recordMoment(
  history: HistoryStore,
  key: string,
  opened: PieceMusic,
  music: PieceMusic,
  at: number,
): void {
  history.setState((state) => {
    const made = state.moments[key] ?? [
      { at, music: opened, added: 0, removed: 0, bars: [], created: true as const },
    ]
    const [newest, older] = made
    const joins =
      newest !== undefined &&
      !newest.created &&
      newest.restored === undefined &&
      at - newest.at < MOMENT_SPAN_MS
    const base = (joins ? older : newest)?.music ?? opened
    const [before, after] = [readDraft(base), readDraft(music)]
    if (!joins && sameValue(before, after)) return { moments: { ...state.moments, [key]: made } }
    return {
      moments: {
        ...state.moments,
        [key]: withMoment(made, { at, music, ...draftChanges(before, after) }),
      },
    }
  })
}
