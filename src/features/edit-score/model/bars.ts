import type { PlacedNote } from '@piano/music/arrangement'
import {
  barTicks,
  beatsPerBar,
  meterParts,
  pedalLine,
  playOrder,
  writtenOutCloses,
  countTicks,
  TICKS_PER_BEAT,
  type MidBarline,
  type TempoChange,
  type Tick,
  endingMarksOf,
} from '@piano/music'
import { staffPlace, type BarsPerSystem } from '@piano/music/notation'
import type { BarsClip } from './clip'
import { pedalIn } from './pedal-in'
import {
  byTime,
  everyNote,
  HAND_IDS,
  isHandLayer,
  withEveryStaff,
  type Draft,
  type DraftBar,
  type NoteLayer,
  barMeter,
  longestBar,
  barsOf,
  rebarred,
  retimed,
  formatKindOf,
  formatOf,
  savedLayout,
  type LayoutRef,
  withLayoutFormat,
} from '@/entities/piece'
import { versesInOrder } from './sections'
import { nextInTurn } from './time-patterns'
import { barsSpan } from './timeline'
import { slotsOf, spliceAll, withSlots, type Slot } from './structure'

export interface BarRange {
  readonly from: number
  readonly to: number
}

const numbered = (slots: readonly Slot[], from = 0): number[][] => slots.map((_, i) => [from + i])

const plain = (bar: DraftBar): Slot => ({ bar, systemBreak: false, newSection: null })

const endOf = (draft: Draft, index: number): Tick => {
  const placed = barsOf(draft)[index]
  return placed ? placed.start + placed.bar.ticks : 0
}

const isFinal = (bar: DraftBar | undefined): boolean => bar?.barline === 'final'

const withoutFinal = (bar: DraftBar): DraftBar => {
  if (!isFinal(bar)) return bar
  const { barline: _final, ...open } = bar
  return open
}

const lastBar = (slots: readonly Slot[], change: (bar: DraftBar) => DraftBar): Slot[] =>
  slots.map((slot, i) => (i === slots.length - 1 ? { ...slot, bar: change(slot.bar) } : slot))

const closed = (bar: DraftBar): DraftBar => (bar.barline ? bar : { ...bar, barline: 'final' })

function insertSlots(draft: Draft, after: number, bars: readonly DraftBar[]): Draft {
  const slots = slotsOf(draft)
  const before = slots.slice(0, after + 1)
  const closes = after === slots.length - 1 && isFinal(slots[after]?.bar)
  const inserted = lastBar(
    bars.map((bar) => plain({ ...bar, chords: bar.chords.map((chord) => ({ ...chord })) })),
    withoutFinal,
  )
  const ticks = bars.reduce((sum, bar) => sum + bar.ticks, 0)
  const at = endOf(draft, after)
  const held = [
    ...numbered(before),
    ...bars.map(() => []),
    ...numbered(slots.slice(after + 1), after + 1),
  ]
  return spliceAll(
    withSlots(rebarred(draft, held), [
      ...(closes ? lastBar(before, withoutFinal) : before),
      ...(closes ? lastBar(inserted, closed) : inserted),
      ...slots.slice(after + 1),
    ]),
    at,
    0,
    ticks,
  )
}

const newBar = (draft: Draft, index: number): DraftBar => ({
  ticks: beatsPerBar(barMeter(draft, index)) * TICKS_PER_BEAT,
  chords: [],
})

const changesOf = ({
  clefs,
  meterChange,
  keyChange,
  tempoChanges,
}: DraftBar): Partial<DraftBar> => ({
  ...(clefs ? { clefs } : {}),
  ...(meterChange ? { meterChange } : {}),
  ...(keyChange ? { keyChange } : {}),
  ...(tempoChanges ? { tempoChanges } : {}),
})

const withoutChanges = ({
  clefs: _clefs,
  meterChange: _meter,
  keyChange: _key,
  tempoChanges: _tempos,
  ...bar
}: DraftBar): DraftBar => bar

const changesIn = (bars: readonly DraftBar[]): Partial<DraftBar> =>
  bars.reduce<Partial<DraftBar>>((carried, bar) => {
    const changes = changesOf(bar)
    const clefs = { ...carried.clefs, ...changes.clefs }
    return { ...carried, ...changes, ...(Object.keys(clefs).length > 0 ? { clefs } : {}) }
  }, {})

const withChanges = (bar: DraftBar, before: Partial<DraftBar>): DraftBar => ({
  ...before,
  ...bar,
  ...(before.clefs ? { clefs: { ...before.clefs, ...bar.clefs } } : {}),
})

export function insertBar(draft: Draft, after: number): Draft {
  const bars = barsOf(draft)
  if (!bars[after]) return draft
  const turn = after === bars.length - 1 ? nextInTurn(draft) : null
  const bar = newBar(draft, after)
  return insertSlots(draft, after, [
    turn && turn !== barMeter(draft, after)
      ? { ...bar, ticks: barTicks(turn), meterChange: { meter: turn } }
      : bar,
  ])
}

export function insertBarBefore(draft: Draft, index: number): Draft {
  const placed = barsOf(draft)[index]
  const slots = slotsOf(draft)
  const slot = slots[index]
  if (!placed || !slot) return draft
  const bar = { ...newBar(draft, index), ...changesOf(slot.bar) }
  const held = [...numbered(slots.slice(0, index)), [], ...numbered(slots.slice(index), index)]
  return spliceAll(
    withSlots(rebarred(draft, held), [
      ...slots.slice(0, index),
      { ...slot, bar },
      { bar: withoutChanges(slot.bar), systemBreak: false, newSection: null },
      ...slots.slice(index + 1),
    ]),
    placed.start,
    0,
    bar.ticks,
  )
}

export function deleteBars(draft: Draft, { from, to }: BarRange): Draft {
  const slots = slotsOf(draft)
  if (from < 0 || to >= slots.length || from > to || to - from + 1 >= slots.length) return draft
  const removed = slots.slice(from, to + 1)
  const startsSystem = removed.some((slot) => slot.systemBreak)
  const section = removed.findLast((slot) => slot.newSection)?.newSection ?? null
  const changes = changesIn(removed.map((slot) => slot.bar))
  const after = slots.slice(to + 1).map((slot, i) =>
    i === 0
      ? {
          ...slot,
          bar: withChanges(slot.bar, changes),
          systemBreak: slot.systemBreak || startsSystem,
          newSection: slot.newSection ?? section,
        }
      : slot,
  )
  const start = barsOf(draft)[from]?.start ?? 0
  const ticks = removed.reduce((sum, slot) => sum + slot.bar.ticks, 0)
  const before = slots.slice(0, from)
  const kept = after.length === 0 && isFinal(removed.at(-1)?.bar) ? lastBar(before, closed) : before
  const held = [...numbered(before), ...numbered(after, to + 1)]
  return versesInOrder(
    spliceAll(withSlots(rebarred(draft, held), [...kept, ...after]), start, ticks, 0),
  )
}

export function copyBars(draft: Draft, range: BarRange): BarsClip {
  const span = barsSpan(draft, range)
  const start = span?.from ?? 0
  const end = span?.to ?? start
  const inside = (notes: readonly PlacedNote[]) =>
    notes
      .filter((n) => n.startTick >= start && n.startTick < end)
      .map((n) => ({
        ...n,
        startTick: n.startTick - start,
        durationTicks: Math.min(n.durationTicks, end - n.startTick),
      }))
  const ossia = HAND_IDS.flatMap((hand) => {
    const notes = inside(draft.ossia?.[hand] ?? [])
    return notes.length > 0 ? [[hand, notes] as const] : []
  })
  return {
    kind: 'bars',
    bars: barsOf(draft)
      .slice(range.from, range.to + 1)
      .map((placed) => placed.bar),
    staves: draft.staves.map((staff) => inside(staff.notes)),
    hands: { rh: inside(draft.hands.rh), lh: inside(draft.hands.lh) },
    ossia: Object.fromEntries(ossia),
    spans: draft.spans
      .filter((span) => span.from >= start && span.to <= end)
      .map((span) => ({ ...span, from: span.from - start, to: span.to - start })),
    rests: draft.rests
      .filter((rest) => rest.startTick >= start && rest.startTick < end)
      .map((rest) => ({ ...rest, startTick: rest.startTick - start })),
    pedal: pedalIn(draft.pedal, start, end),
  }
}

export function pasteBars(draft: Draft, after: number, clip: BarsClip): Draft {
  if (clip.bars.length === 0) return draft
  const at = endOf(draft, after)
  const copied = (layer: NoteLayer): readonly PlacedNote[] =>
    isHandLayer(layer) ? clip.hands[layer] : (clip.staves[staffPlace(layer)] ?? [])
  const placed = (notes: readonly PlacedNote[]) =>
    notes.map((n) => ({ ...n, startTick: n.startTick + at }))
  const written = withEveryStaff(insertSlots(draft, after, clip.bars), (notes, layer, ossia) =>
    ossia ? [...notes] : [...notes, ...placed(copied(layer))].sort(byTime),
  )
  const ossia = { ...written.ossia }
  for (const hand of HAND_IDS) {
    const notes = clip.ossia[hand]
    if (notes) ossia[hand] = [...(ossia[hand] ?? []), ...placed(notes)].sort(byTime)
  }
  const drawn = (layer: NoteLayer) =>
    isHandLayer(layer) || draft.staves[staffPlace(layer)] !== undefined
  return {
    ...written,
    ...(Object.keys(ossia).length > 0 ? { ossia } : {}),
    spans: [
      ...written.spans,
      ...clip.spans
        .filter((span) => drawn(span.layer))
        .map((span) => ({ ...span, from: span.from + at, to: span.to + at })),
    ],
    rests: [
      ...written.rests,
      ...clip.rests
        .filter((rest) => drawn(rest.layer))
        .map((rest) => ({ ...rest, startTick: rest.startTick + at })),
    ],
    pedal: pedalLine([
      ...written.pedal,
      ...clip.pedal.map((event) => ({ ...event, tick: event.tick + at })),
    ]),
  }
}

const firstBar = (draft: Draft): Tick => beatsPerBar(barMeter(draft, 0)) * TICKS_PER_BEAT

const isPickup = (draft: Draft, index: number, ticks: Tick): boolean =>
  index === 0 && ticks < firstBar(draft)

export const draftPickup = (draft: Draft): boolean => {
  const first = draft.sections[0]?.systems[0]?.[0]
  return first !== undefined && isPickup(draft, 0, first.ticks)
}

export function setPickupTicks(draft: Draft, ticks: Tick): Draft {
  const placed = barsOf(draft)[0]
  if (!placed) return draft
  const shift = ticks - placed.bar.ticks
  const moved = placed.bar.chords.map((chord) => ({
    ...chord,
    at: chord.at === 0 && shift > 0 ? 0 : chord.at + shift,
  }))
  const sounding = moved.findLast((chord) => chord.at <= 0)
  const chords = moved
    .filter((chord) => chord.at > 0 || chord === sounding)
    .map((chord) => (chord === sounding ? { ...chord, at: 0 } : chord))
  const bar: DraftBar = { ...placed.bar, ticks, chords }
  const slots = slotsOf(draft)
  const resized = withSlots(
    draft,
    slots.map((slot, i) => (i === 0 ? { ...slot, bar } : slot)),
  )
  return shift < 0
    ? spliceAll(resized, placed.start, -shift, 0)
    : spliceAll(resized, placed.start, 0, shift)
}

export function setPickup(draft: Draft, ticks: Tick): Draft {
  const placed = barsOf(draft)[0]
  if (!placed || ticks <= 0 || ticks > firstBar(draft) || ticks === placed.bar.ticks) return draft
  return setPickupTicks(draft, ticks)
}

export function setBarTicks(draft: Draft, index: number, ticks: Tick): Draft {
  const placed = barsOf(draft)[index]
  if (!placed || ticks <= 0 || ticks === placed.bar.ticks) return draft
  if (isPickup(draft, index, placed.bar.ticks) && ticks < firstBar(draft))
    return setPickupTicks(draft, ticks)
  const slots = slotsOf(draft)
  const bar: DraftBar = {
    ...placed.bar,
    ticks,
    chords: placed.bar.chords.filter((chord) => chord.at < ticks),
  }
  const resized = withSlots(
    draft,
    slots.map((slot, i) => (i === index ? { ...slot, bar } : slot)),
  )
  const old = placed.bar.ticks
  return ticks < old
    ? spliceAll(resized, placed.start + ticks, old - ticks, 0)
    : spliceAll(resized, placed.start + old, 0, ticks - old)
}

export function withSystemBreak(draft: Draft, index: number): Draft {
  const slots = slotsOf(draft)
  const slot = slots[index]
  if (!slot || slot.systemBreak) return draft
  return withSlots(
    draft,
    slots.map((other, i) => (i === index ? { ...other, systemBreak: true } : other)),
  )
}

export function startsSystem(draft: Draft, index: number): boolean {
  return index > 0 && slotsOf(draft)[index]?.systemBreak === true
}

export function systemEndMoved(
  draft: Draft,
  move: 'push' | 'pull',
  from: number,
  next: number,
): Draft {
  if (move === 'pull') return startsSystem(draft, next) ? toggleSystemBreak(draft, next) : draft
  if (startsSystem(draft, from)) return draft
  const broken = toggleSystemBreak(draft, from)
  return startsSystem(broken, next) ? toggleSystemBreak(broken, next) : broken
}

const broken = (draft: Draft, { from, to }: BarRange) =>
  slotsOf(draft).flatMap((slot, i) =>
    i > 0 && i >= from && i <= to && slot.systemBreak && !slot.newSection ? [i] : [],
  )

export const systemBreaksIn = (draft: Draft, range: BarRange): boolean =>
  broken(draft, range).length > 0

export function removeSystemBreaks(draft: Draft, range: BarRange): Draft {
  const joined = new Set(broken(draft, range))
  if (joined.size === 0) return draft
  return withSlots(
    draft,
    slotsOf(draft).map((slot, i) => (joined.has(i) ? { ...slot, systemBreak: false } : slot)),
  )
}

const withBarsPerSystem = (
  draft: Draft,
  layout: LayoutRef,
  barsPerSystem: BarsPerSystem,
): Draft => ({
  ...draft,
  layouts: withLayoutFormat(
    draft.layouts,
    layout,
    savedLayout({ ...formatOf(draft.layouts, layout), barsPerSystem }, formatKindOf(layout)),
  ),
})

export function lockedSystems(draft: Draft, starts: readonly number[], layout: LayoutRef): Draft {
  const opens = new Set(starts)
  const slots = slotsOf(draft).map((slot, at) => ({ ...slot, systemBreak: opens.has(at) }))
  return withBarsPerSystem(withSlots(draft, slots), layout, 'breaks')
}

const wholeDraft = (draft: Draft): BarRange => ({ from: 0, to: barsOf(draft).length - 1 })

export const isLaidOutByHand = (draft: Draft, layout: LayoutRef): boolean =>
  formatOf(draft.layouts, layout)?.barsPerSystem !== undefined ||
  systemBreaksIn(draft, wholeDraft(draft)) ||
  barsOf(draft).some(({ bar }) => bar.frameBreak)

export function resetSystems(draft: Draft, layout: LayoutRef): Draft {
  const slots = slotsOf(draft).map(({ bar: { frameBreak: _, ...bar }, ...slot }) => ({
    ...slot,
    bar,
    systemBreak: false,
  }))
  return withBarsPerSystem(withSlots(draft, slots), layout, 'fit')
}

export function toggleSystemBreak(draft: Draft, index: number): Draft {
  const slots = slotsOf(draft)
  const slot = slots[index]
  if (!slot || index === 0 || slot.newSection) return draft
  return withSlots(
    draft,
    slots.map((other, i) => (i === index ? { ...other, systemBreak: !slot.systemBreak } : other)),
  )
}

export function intoOneSystem(draft: Draft, { from, to }: BarRange): Draft {
  const slots = slotsOf(draft)
  const starts = (i: number) => i > 0 && (i === from || i === to + 1)
  return withSlots(
    draft,
    slots.map((slot, i) => {
      if (slot.newSection) return slot
      if (starts(i)) return slot.systemBreak ? slot : { ...slot, systemBreak: true }
      if (i > from && i <= to && slot.systemBreak) return { ...slot, systemBreak: false }
      return slot
    }),
  )
}

const END_MARKS = [
  'barline',
  'times',
  'jump',
  'fine',
  'toCoda',
  'barFermata',
] as const satisfies readonly (keyof DraftBar)[]

function withoutEnd(bar: DraftBar): DraftBar {
  const {
    barline: _barline,
    times: _times,
    jump: _jump,
    fine: _fine,
    toCoda: _toCoda,
    barFermata: _barFermata,
    ...rest
  } = bar
  return rest
}

function endMarksOf(bar: DraftBar): Partial<DraftBar> {
  const marks: {
    -readonly [K in 'barline' | 'times' | 'jump' | 'fine' | 'toCoda' | 'barFermata']?: DraftBar[K]
  } = {}
  if (bar.barline !== undefined) marks.barline = bar.barline
  if (bar.times !== undefined) marks.times = bar.times
  if (bar.jump !== undefined) marks.jump = bar.jump
  if (bar.fine !== undefined) marks.fine = bar.fine
  if (bar.toCoda !== undefined) marks.toCoda = bar.toCoda
  if (bar.barFermata !== undefined) marks.barFermata = bar.barFermata
  return marks
}

const movedTempos = (bar: DraftBar, by: Tick): TempoChange[] =>
  (bar.tempoChanges ?? []).map(({ at = 0, ...change }) =>
    at + by === 0 ? change : { ...change, at: at + by },
  )

const movedBarlines = (bar: DraftBar, by: Tick): MidBarline[] =>
  (bar.midBarlines ?? []).map((line) => ({ ...line, at: line.at + by }))

function withMidBarlines(
  { midBarlines: _was, ...bar }: DraftBar,
  midBarlines: readonly MidBarline[],
): DraftBar {
  return midBarlines.length > 0 ? { ...bar, midBarlines } : bar
}

function withTempos(
  { tempoChanges: _was, ...bar }: DraftBar,
  tempoChanges: readonly TempoChange[],
): DraftBar {
  return tempoChanges.length > 0 ? { ...bar, tempoChanges } : bar
}

export type JoinObstacle = 'OneBar' | 'Sections' | 'TooLong'

export function joinObstacle(draft: Draft, { from, to }: BarRange): JoinObstacle | null {
  const joined = slotsOf(draft).slice(from, to + 1)
  if (joined.length < 2) return 'OneBar'
  if (joined.slice(1).some((slot) => slot.newSection)) return 'Sections'
  const ticks = joined.reduce((sum, slot) => sum + slot.bar.ticks, 0)
  return ticks > longestBar(barMeter(draft, from)) ? 'TooLong' : null
}

export function joinBars(draft: Draft, { from, to }: BarRange): Draft {
  const slots = slotsOf(draft)
  const placed = barsOf(draft)
  const first = placed[from]
  const last = placed[to]
  if (!first || !last || from >= to) return draft
  if (slots.slice(from + 1, to + 1).some((slot) => slot.newSection)) return draft
  const joined = placed.slice(from, to + 1)
  const joinedBar = withTempos(
    {
      ...withoutEnd(first.bar),
      ...endMarksOf(last.bar),
      ticks: joined.reduce((sum, each) => sum + each.bar.ticks, 0),
      chords: joined.flatMap((each) =>
        each.bar.chords.map((chord) => ({ ...chord, at: chord.at + each.start - first.start })),
      ),
    },
    joined.flatMap((each) => movedTempos(each.bar, each.start - first.start)),
  )
  const bar = withMidBarlines(
    joinedBar,
    joined.flatMap((each) => movedBarlines(each.bar, each.start - first.start)),
  )
  const slot = slots[from]
  if (!slot) return draft
  const { tempoChanges: _tempos, ...hidden } = changesIn(joined.slice(1).map((each) => each.bar))
  const held = [
    ...numbered(slots.slice(0, from)),
    slots.slice(from, to + 1).map((_, i) => from + i),
    ...numbered(slots.slice(to + 1), to + 1),
  ]
  return withSlots(rebarred(draft, held), [
    ...slots.slice(0, from),
    { ...slot, bar },
    ...slots
      .slice(to + 1)
      .map((after, i) => (i === 0 ? { ...after, bar: withChanges(after.bar, hidden) } : after)),
  ])
}

export function splitBar(draft: Draft, tick: Tick): Draft {
  const placed = barsOf(draft).find(
    (each) => tick > each.start && tick < each.start + each.bar.ticks,
  )
  const slots = slotsOf(draft)
  const slot = placed && slots[placed.index]
  if (!placed || !slot) return draft
  const cut = tick - placed.start
  const before = placed.bar.chords.filter((chord) => chord.at < cut)
  const after = placed.bar.chords
    .filter((chord) => chord.at >= cut)
    .map((chord) => ({ ...chord, at: chord.at - cut }))
  const held = before.at(-1)
  const tempos = movedTempos(placed.bar, 0)
  const head = withTempos(
    { ...withoutEnd(placed.bar), ticks: cut, chords: before },
    tempos.filter(({ at = 0 }) => at < cut),
  )
  const tail: DraftBar = {
    ...endMarksOf(placed.bar),
    ...endingMarksOf(placed.bar),
    ...(placed.bar.clefs === undefined ? {} : { clefs: placed.bar.clefs }),
    ticks: placed.bar.ticks - cut,
    chords: after[0]?.at === 0 || !held ? after : [{ ...held, at: 0 }, ...after],
  }
  const lines = placed.bar.midBarlines ?? []
  const cutLine = lines.find(({ at }) => at === cut)
  const bars = [
    ...numbered(slots.slice(0, placed.index + 1)),
    ...numbered(slots.slice(placed.index), placed.index),
  ]
  return withSlots(rebarred(draft, bars), [
    ...slots.slice(0, placed.index),
    {
      ...slot,
      bar: withMidBarlines(
        cutLine ? { ...head, barline: cutLine.barline } : head,
        lines.filter(({ at }) => at < cut),
      ),
    },
    {
      bar: withMidBarlines(
        withTempos(
          tail,
          movedTempos(placed.bar, -cut).filter(({ at = 0 }) => at >= 0),
        ),
        movedBarlines(placed.bar, -cut).filter(({ at }) => at > 0),
      ),
      systemBreak: false,
      newSection: null,
    },
    ...slots.slice(placed.index + 1),
  ])
}

const FLOWS: ReadonlySet<string> = new Set([
  'ticks',
  'chords',
  'tempoChanges',
  'midBarlines',
  ...END_MARKS,
])

const startsRun = ({ bar, newSection }: Slot): boolean =>
  newSection !== null ||
  Object.entries(bar).some(([key, value]) => value !== undefined && !FLOWS.has(key))

const endsRun = ({ bar }: Slot): boolean => Object.keys(endMarksOf(bar)).length > 0

function runsIn(slots: readonly Slot[], { from, to }: BarRange, length: Tick): BarRange[] {
  const runs: BarRange[] = []
  for (let i = from; i <= to; i += 1) {
    const slot = slots[i]
    const before = slots[i - 1]
    const run = runs.at(-1)
    if (!slot) break
    const goesOn =
      run &&
      before &&
      !startsRun(slot) &&
      !endsRun(before) &&
      slot.bar.ticks === length &&
      before.bar.ticks === length
    if (goesOn) runs[runs.length - 1] = { from: run.from, to: i }
    else runs.push({ from: i, to: i })
  }
  return runs
}

function runCutAt(draft: Draft, { from, to }: BarRange, cuts: readonly Tick[]): Draft {
  const placed = barsOf(draft)
  const start = placed[from]?.start ?? 0
  const end = endOf(draft, to)
  const breaks = slotsOf(draft).flatMap((slot, i) =>
    slot.systemBreak && i > from && i <= to ? [placed[i]?.start ?? 0] : [],
  )
  let next = joinBars(draft, { from, to })
  for (const cut of cuts) next = splitBar(next, start + cut)
  for (const at of breaks) {
    const bar = barsOf(next).find((each) => each.start >= at && each.start < end)
    if (bar) next = withSystemBreak(next, bar.index)
  }
  return next
}

export function barsRecut(
  draft: Draft,
  { from, to }: BarRange,
  lengths: readonly [Tick, ...Tick[]],
): Draft {
  const slots = slotsOf(draft)
  const runs: BarRange[] = []
  for (let i = from; i <= to; i += 1) {
    const slot = slots[i]
    const before = slots[i - 1]
    const run = runs.at(-1)
    if (!slot) break
    if (run && before && !startsRun(slot) && !endsRun(before))
      runs[runs.length - 1] = { ...run, to: i }
    else runs.push({ from: i, to: i })
  }
  let next = draft
  let moved = 0
  let turn = 0
  for (const run of runs) {
    const range = { from: run.from + moved, to: run.to + moved }
    const count = barsOf(next).length
    const ticks = endOf(next, range.to) - (barsOf(next)[range.from]?.start ?? 0)
    const cuts: Tick[] = []
    for (let at = 0; at < ticks; turn += 1) {
      cuts.push(at)
      at += lengths[turn % lengths.length] ?? lengths[0]
    }
    next = runCutAt(next, range, cuts)
    moved += barsOf(next).length - count
  }
  return next
}

export function movedBarLines(draft: Draft, range: BarRange, was: Tick, length: Tick): Draft {
  const last = barsOf(draft).length - 1
  const fills = range.to === last && barsOf(draft)[last]?.bar.ticks === was
  const next = runsIn(slotsOf(draft), range, was).reduceRight((music, run) => {
    const ticks = (run.to - run.from + 1) * was
    const cuts = Array.from({ length: Math.ceil(ticks / length) }, (_, at) => at * length)
    return runCutAt(music, run, cuts)
  }, draft)
  return fills ? setBarTicks(next, barsOf(next).length - 1, length) : next
}

const REPEAT_MARKS = [
  'repeatStart',
  'times',
  'ending',
  'segno',
  'coda',
  'jump',
  'fine',
  'toCoda',
] as const satisfies readonly (keyof DraftBar)[]

export const hasRepeats = (draft: Draft): boolean =>
  barsOf(draft).some(
    ({ bar }) => bar.barline === 'repeat' || REPEAT_MARKS.some((key) => bar[key] !== undefined),
  )

function playedBar(bar: DraftBar, pass: number): DraftBar {
  const {
    repeatStart: _repeatStart,
    times: _times,
    ending: _ending,
    endingTo: _endingTo,
    endingPasses: _endingPasses,
    endingText: _endingText,
    segno: _segno,
    coda: _coda,
    jump: _jump,
    fine: _fine,
    toCoda: _toCoda,
    barline,
    rehearsalMark,
    frameBreak,
    ...rest
  } = bar
  const kept = barline === 'repeat' || barline === 'final' ? undefined : barline
  return {
    ...rest,
    ...(kept && { barline: kept }),
    ...(pass === 1 && rehearsalMark !== undefined && { rehearsalMark }),
    ...(pass === 1 && frameBreak && { frameBreak }),
    chords: rest.chords.map((chord) => ({ ...chord })),
  }
}

function passLyrics(n: PlacedNote, pass: number): PlacedNote {
  if (!n.lyrics || n.lyrics.length < 2) return n
  const { lyrics, ...rest } = n
  const verse = lyrics[pass - 1] ?? null
  return verse ? { ...rest, lyrics: [verse] } : rest
}

export function unrollRepeats(draft: Draft): Draft {
  if (!hasRepeats(draft)) return draft
  const placed = barsOf(draft)
  const slots = slotsOf(draft)
  const marks = placed.map(({ bar }) => bar)
  const order = playOrder(marks)
  const passes = new Map<number, number>()
  const played = order.flatMap((written, i) => {
    const slot = slots[written]
    const from = placed[written]
    if (!slot || !from) return []
    const pass = (passes.get(written) ?? 0) + 1
    passes.set(written, pass)
    const systemBreak = i === 0 || slot.systemBreak
    return [
      {
        written,
        pass,
        from: from.start,
        slot: { ...slot, systemBreak, bar: playedBar(slot.bar, pass) },
      },
    ]
  })
  const closes = writtenOutCloses(marks, order)
  const unrolled = played.map((each, i) =>
    closes && i === played.length - 1
      ? { ...each, slot: { ...each.slot, bar: { ...each.slot.bar, barline: 'final' as const } } }
      : each,
  )
  const starts: Tick[] = []
  unrolled.reduce((at, each) => {
    starts.push(at)
    return at + each.slot.bar.ticks
  }, 0)
  const moved = <T extends { readonly startTick: Tick }>(
    items: readonly T[],
    fit: (item: T, pass: number, end: Tick) => T,
  ): T[] =>
    unrolled.flatMap((each, i) => {
      const end = each.from + each.slot.bar.ticks
      const at = starts[i] ?? 0
      return items
        .filter((item) => item.startTick >= each.from && item.startTick < end)
        .map((item) => ({
          ...fit(item, each.pass, end),
          startTick: item.startTick - each.from + at,
        }))
    })
  const notes = (from: readonly PlacedNote[]) =>
    moved(from, (n, pass, end) => ({
      ...passLyrics(n, pass),
      durationTicks: Math.min(n.durationTicks, end - n.startTick),
    }))
  const pedal = moved(
    draft.pedal.map((event) => ({ ...event, startTick: event.tick })),
    (event) => event,
  ).map(({ startTick, ...event }) => ({ ...event, tick: startTick }))
  const spans = moved(
    draft.spans.map((span) => ({ span, startTick: span.from })),
    (item) => item,
  ).map(({ span, startTick }) => ({
    ...span,
    from: startTick,
    to: startTick + span.to - span.from,
  }))
  const rests = moved(draft.rests, (rest) => rest)
  return versesInOrder({
    ...withEveryStaff(
      withSlots(
        rebarred(
          retimed(draft, (tick) =>
            moved([{ startTick: tick }], (item) => item).map(({ startTick }) => startTick),
          ),
          unrolled.map((each) => [each.written]),
        ),
        unrolled.map((each) => each.slot),
      ),
      (from) => notes(from),
    ),
    pedal,
    spans,
    rests,
  })
}

export function emptyTrailingBars(draft: Draft): BarRange | null {
  const placed = barsOf(draft)
  const notes = everyNote(draft)
  let from = placed.length
  while (from > 1) {
    const last = placed[from - 1]
    if (!last) break
    const end = last.start + last.bar.ticks
    const used =
      last.bar.chords.length > 0 ||
      notes.some((n) => n.startTick < end && n.startTick + n.durationTicks > last.start)
    if (used) break
    from -= 1
  }
  return from < placed.length ? { from, to: placed.length - 1 } : null
}

interface BarLength {
  readonly units: number
  readonly unit: number
  readonly written: number
  readonly most: number
}

export function barLength(draft: Draft, index: number): BarLength | null {
  const placed = barsOf(draft)[index]
  if (!placed) return null
  const meter = barMeter(draft, index)
  return {
    units: Math.round(placed.bar.ticks / countTicks(meter)),
    unit: meterParts(meter).unit,
    written: meterParts(meter).count,
    most: Math.floor(longestBar(meter) / countTicks(meter)),
  }
}

export function setBarLengths(draft: Draft, { from, to }: BarRange, units: number): Draft {
  let next = draft
  for (let index = from; index <= to; index += 1) {
    if (!barsOf(next)[index]) continue
    const meter = barMeter(next, index)
    next = setBarTicks(next, index, Math.min(units * countTicks(meter), longestBar(meter)))
  }
  return next
}

const SHORTEST = TICKS_PER_BEAT / 32

export const fitsBarLength = (ticks: Tick): boolean => ticks % SHORTEST === 0

export function canLengthenBar(draft: Draft, at: Tick, ticks: Tick): boolean {
  const index = barsOf(draft).findIndex(({ start, bar }) => at >= start && at < start + bar.ticks)
  const bar = barsOf(draft)[index]?.bar
  return (
    bar !== undefined &&
    fitsBarLength(ticks) &&
    bar.ticks + ticks <= longestBar(barMeter(draft, index))
  )
}

export function lengthenBar(draft: Draft, at: Tick, ticks: Tick): Draft {
  const placed = barsOf(draft).find(({ start, bar }) => at >= start && at < start + bar.ticks)
  if (!placed) return draft
  const from = at - placed.start
  const bar: DraftBar = {
    ...placed.bar,
    ticks: placed.bar.ticks + ticks,
    chords: placed.bar.chords.map((chord) =>
      chord.at >= from ? { ...chord, at: chord.at + ticks } : chord,
    ),
  }
  const slots = slotsOf(draft).map((slot, i) => (i === placed.index ? { ...slot, bar } : slot))
  return spliceAll(withSlots(draft, slots), at, 0, ticks, 'stretched')
}

export function removeTime(draft: Draft, { from, to }: { from: Tick; to: Tick }): Draft {
  if (to <= from) return draft
  const touched = barsOf(draft)
    .filter(({ start, bar }) => start < to && start + bar.ticks > from)
    .reverse()
  return touched.reduce((next, { index }) => {
    const placed = barsOf(next)[index]
    if (!placed) return next
    const a = Math.max(from, placed.start) - placed.start
    const b = Math.min(to, placed.start + placed.bar.ticks) - placed.start
    if (a === 0 && b === placed.bar.ticks)
      return barsOf(next).length > 1 ? deleteBars(next, { from: index, to: index }) : next
    const cut = b - a
    const kept = placed.bar.chords
      .filter((chord) => chord.at < a || chord.at >= b)
      .map((chord) => (chord.at >= b ? { ...chord, at: chord.at - cut } : chord))
    const held = placed.bar.chords.filter((chord) => chord.at < b).at(-1)
    const chords = kept[0]?.at === 0 || !held ? kept : [{ ...held, at: 0 }, ...kept]
    const bar: DraftBar = { ...placed.bar, ticks: placed.bar.ticks - cut, chords }
    const slots = slotsOf(next)
    return spliceAll(
      withSlots(
        next,
        slots.map((slot, i) => (i === index ? { ...slot, bar } : slot)),
      ),
      placed.start + a,
      cut,
      0,
    )
  }, draft)
}
