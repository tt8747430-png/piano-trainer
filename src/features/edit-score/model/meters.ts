import {
  barTicks,
  beatUnit,
  eighthTicks,
  beatIsDotted,
  metersInOneBeat,
  meterSymbol,
  TICKS_PER_BEAT,
  type Meter,
  type MeterChange,
  type OpenTime,
  type Tick,
} from '@piano/music'
import { finestValue } from '@piano/music/notation'
import {
  barsRecut,
  movedBarLines,
  setBarTicks,
  setPickup,
  setPickupTicks,
  splitBar,
  type BarRange,
} from './bars'
import {
  barsOf,
  everyNote,
  forcesOf,
  isGrouping,
  readDraft,
  retimed,
  tempoUpTo,
  withEveryStaff,
  writeDraft,
  type Draft,
  type DraftBar,
  meterChangeAt,
  keptTempo,
} from '@/entities/piece'
import { resizedBar, withEveryBar } from './bar-times'
import { withoutHands } from './chart-music'
import { timePattern } from './time-patterns'
import { withTempo } from './settings'

const sameKind = (a: Meter, b: Meter): boolean => beatIsDotted(a) === beatIsDotted(b)

function inBeatOfSong(draft: Draft, at: number, meters: readonly Meter[]): (each: Meter) => Meter {
  const written = barsOf(draft).flatMap(({ bar, index }) =>
    index !== at && bar.meterChange ? [bar.meterChange.meter, ...(bar.meterChange.with ?? [])] : [],
  )
  return metersInOneBeat([...(at === 0 ? [] : [draft.meter]), ...written, ...meters])
}

export const takesMeter = (draft: Draft, bar: number, meter: Meter): boolean =>
  rescaled(draft, inBeatOfSong(draft, bar, [meter])(bar === 0 ? meter : draft.meter)) !== null

const kindFactor = (from: Meter, to: Meter): number =>
  sameKind(from, to) ? 1 : beatIsDotted(to) ? 2 / 3 : 3 / 2

function rescaled(draft: Draft, meter: Meter): Draft | null {
  const factor = kindFactor(draft.meter, meter)
  if (factor === 1) return draft
  const grid = finestValue(meter)
  let whole = true
  const scale = (tick: Tick): Tick => {
    const scaled = Math.round(tick * factor)
    if (scaled % grid !== 0) whole = false
    return scaled
  }
  const tempo = keptTempo(draft.tempo * factor)
  const tempoTo =
    draft.tempoTo === undefined ? undefined : tempoUpTo(tempo, keptTempo(draft.tempoTo * factor))
  const timed = withTempo(draft, tempo, tempoTo)
  const forces = forcesOf(draft)
  const barsScaled = withEveryBar(draft, (bar, index) => {
    const unit = beatUnit(forces[index]?.meter ?? draft.meter)
    const marked = bar.tempoChanges
      ? { ...bar, tempoChanges: bar.tempoChanges.map((change) => ({ unit, ...change })) }
      : bar
    return resizedBar(marked, scale(bar.ticks), {
      chords: scale,
      marks: (tick) => Math.round(tick * factor),
    })
  })
  const next = withEveryStaff(
    {
      ...retimed(timed, (tick) => [Math.round(tick * factor)]),
      tempoUnit: draft.tempoUnit ?? beatUnit(draft.meter),
      sections: barsScaled.sections,
      pedal: draft.pedal.map((event) => ({ ...event, tick: Math.round(event.tick * factor) })),
      spans: draft.spans.map((span) => ({ ...span, from: scale(span.from), to: scale(span.to) })),
      rests: draft.rests.map((rest) => ({
        ...rest,
        startTick: scale(rest.startTick),
        durationTicks: scale(rest.durationTicks),
      })),
    },
    (notes) =>
      notes.map((n) => ({
        ...n,
        startTick: scale(n.startTick),
        durationTicks: scale(n.durationTicks),
      })),
  )
  return whole ? next : null
}

const pickupIn = (ticks: Tick, to: Tick, meter: Meter): Tick => {
  const short = to > TICKS_PER_BEAT ? TICKS_PER_BEAT : eighthTicks(meter)
  return to > short ? Math.min(ticks, to - short) : to
}

const wholeBars = (draft: Draft): Tick[] => forcesOf(draft).map(({ meter }) => barTicks(meter))

interface Resized extends BarRange {
  readonly was: Tick
  readonly now: Tick
}

function resized(was: readonly Tick[], now: readonly Tick[], first: number): Resized[] {
  const runs: Resized[] = []
  for (let i = first; i < now.length; i += 1) {
    const from = was[i]
    const to = now[i]
    if (from === undefined || to === undefined || from === to) continue
    const run = runs.at(-1)
    if (run && run.to === i - 1 && run.was === from && run.now === to)
      runs[runs.length - 1] = { ...run, to: i }
    else runs.push({ from: i, to: i, was: from, now: to })
  }
  return runs
}

const startsShort = (draft: Draft, was: readonly Tick[]): boolean =>
  (barsOf(draft)[0]?.bar.ticks ?? 0) < (was[0] ?? 0)

function flowed(draft: Draft, was: readonly Tick[]): Draft {
  const pickup = startsShort(draft, was)
  const now = wholeBars(draft)
  const next = resized(was, now, pickup ? 1 : 0).reduceRight(
    (music, run) => movedBarLines(music, run, run.was, run.now),
    draft,
  )
  return pickup ? pickupFlowed(next, was[0] ?? 0) : next
}

function pickupFlowed(draft: Draft, was: Tick): Draft {
  const ticks = barsOf(draft)[0]?.bar.ticks ?? 0
  const whole = wholeBars(draft)[0] ?? ticks
  const cut = whole === was ? 0 : ticks - pickupIn(ticks, whole, draft.meter)
  if (cut <= 0) return draft
  const sounds = [...everyNote(draft), ...draft.rests].some(({ startTick }) => startTick < cut)
  if (!sounds) return setPickupTicks(draft, ticks - cut)
  const first = ticks % whole || whole
  const bars = Math.ceil(ticks / whole) - 1
  return Array.from({ length: bars }, (_, at) => first + at * whole).reduce(splitBar, draft)
}

const handsFromChords = (draft: Draft): Draft['hands'] => readDraft(withoutHands(draft)).hands

function playsItsChords(draft: Draft): boolean {
  if (everyNote(draft).some((n) => n.lyrics?.some(Boolean))) return false
  if (draft.ossia || draft.staves.some((staff) => staff.notes.length > 0)) return false
  const { hands, handSpans } = writeDraft(draft)
  if (handSpans) return false
  const chords = writeDraft({ ...draft, hands: handsFromChords(draft) }).hands
  return hands?.rh === chords?.rh && hands?.lh === chords?.lh
}

function inNewBars(draft: Draft, marked: Draft, was: readonly Tick[]): Draft {
  if (everyNote(draft).length === 0) return counted(marked, was)
  if (!playsItsChords(draft)) return flowed(marked, was)
  const fitted = counted(marked, was)
  return { ...fitted, hands: handsFromChords(fitted) }
}

function counted(draft: Draft, was: readonly Tick[]): Draft {
  const now = wholeBars(draft)
  return barsOf(draft).reduceRight((music, { bar, index }) => {
    const from = was[index] ?? barTicks(draft.meter)
    const to = now[index] ?? barTicks(draft.meter)
    if (from === to) return music
    if (index === 0 && bar.ticks < from) {
      const pickup = pickupIn(bar.ticks, to, forcesOf(draft)[0]?.meter ?? draft.meter)
      return pickup === bar.ticks ? music : setPickupTicks(music, pickup)
    }
    return setBarTicks(music, index, bar.ticks === from || bar.ticks > to ? to : bar.ticks)
  }, draft)
}

const withoutMeterChange = ({ meterChange: _was, ...bar }: DraftBar): DraftBar => bar

function setMeter(draft: Draft, meter: Meter): Draft {
  const was = wholeBars(draft).map((ticks) => Math.round(ticks * kindFactor(draft.meter, meter)))
  const scaled = rescaled(draft, meter)
  if (!scaled) return draft
  const { grouping: _grouping, ...rest } = scaled
  const inBeat = metersInOneBeat([meter])
  const next = barsOf(scaled).find(({ bar }) => bar.meterChange)
  const marked = withEveryBar({ ...rest, meter }, (bar, index) => {
    if (!bar.meterChange) return bar
    const { with: others, ...change } = bar.meterChange
    const meterChange = {
      ...change,
      meter: inBeat(change.meter),
      ...(others ? { with: others.map(inBeat) } : {}),
    }
    return index === next?.index && sameChange(meterChange, { meter })
      ? withoutMeterChange(bar)
      : { ...bar, meterChange }
  })
  return inNewBars(draft, marked, was)
}

export const sameChange = (a: MeterChange | undefined, b: MeterChange | undefined): boolean =>
  a?.meter === b?.meter &&
  (a?.grouping ?? []).join('+') === (b?.grouping ?? []).join('+') &&
  a?.symbol === b?.symbol &&
  (a?.hidden ?? false) === (b?.hidden ?? false) &&
  a?.with?.join() === b?.with?.join()

export const inForceChange = (draft: Draft, index: number): MeterChange => {
  const force = forcesOf(draft)[index]
  const meter = force?.meter ?? draft.meter
  const symbol = meterSymbol(meter)
  const written = meterChangeAt(draft, index)
  const { with: _others, ...own } = written ?? {}
  return (
    (written && { ...own, meter: written.meter }) ?? {
      meter,
      ...(force?.grouping ? { grouping: force.grouping } : {}),
      ...(symbol && draft.timeSymbol ? { symbol } : {}),
      ...(draft.timeHidden ? { hidden: true } : {}),
    }
  )
}

function setBarTime(draft: Draft, index: number, change: MeterChange): Draft {
  if (index < 1 || !barsOf(draft)[index]) return draft
  const was = wholeBars(draft)
  const before = inForceChange(draft, index - 1)
  const next = barsOf(draft).find(({ bar, index: at }) => at > index && bar.meterChange)
  const marked = withEveryBar(draft, (bar, at) => {
    if (at === index)
      return sameChange(change, before) ? withoutMeterChange(bar) : { ...bar, meterChange: change }
    if (at === next?.index && sameChange(bar.meterChange, change)) return withoutMeterChange(bar)
    return bar
  })
  return inNewBars(draft, marked, was)
}

export interface TimeChoice {
  readonly meter: Meter
  readonly grouping?: readonly number[] | null
  readonly timeSymbol?: boolean
  readonly timeHidden?: boolean | OpenTime
  readonly pickup?: Tick
  readonly others?: readonly Meter[]
  readonly turns?: boolean
}

function songTime(draft: Draft, choice: TimeChoice): Draft {
  let next = choice.meter === draft.meter ? draft : setMeter(draft, choice.meter)
  if (choice.grouping !== undefined) {
    const { grouping: _was, ...rest } = next
    next =
      choice.grouping && isGrouping(choice.grouping, choice.meter)
        ? { ...rest, grouping: choice.grouping }
        : rest
  }
  if (choice.timeSymbol !== undefined && choice.timeSymbol !== (next.timeSymbol ?? false)) {
    const { timeSymbol: _was, ...rest } = next
    next = choice.timeSymbol ? { ...rest, timeSymbol: true } : rest
  }
  if (
    choice.timeHidden !== undefined &&
    Boolean(choice.timeHidden) !== (next.timeHidden ?? false)
  ) {
    const { timeHidden: _was, ...rest } = next
    next = choice.timeHidden ? { ...rest, timeHidden: true } : rest
  }
  if (choice.pickup !== undefined) next = setPickup(next, choice.pickup)
  return next
}

const inForceTime = ({ grouping }: Draft): Pick<TimeChoice, 'grouping'> =>
  grouping ? { grouping } : {}

function changeFor(draft: Draft, bar: number, choice: TimeChoice): MeterChange {
  const was = inForceChange(draft, bar)
  const grouping = choice.grouping === undefined ? was.grouping : choice.grouping
  const symbol = meterSymbol(choice.meter)
  const shown =
    choice.timeSymbol === undefined ? was.symbol !== undefined : choice.timeSymbol === true
  const hidden = choice.timeHidden ?? was.hidden
  return {
    meter: choice.meter,
    ...(grouping && isGrouping(grouping, choice.meter) ? { grouping } : {}),
    ...(symbol && shown ? { symbol } : {}),
    ...(hidden ? { hidden } : {}),
  }
}

const withMeterChanges = (
  draft: Draft,
  { from, to }: BarRange,
  changeAt: (index: number) => MeterChange | undefined,
): Draft =>
  withEveryBar(draft, (bar, index) => {
    if (index < from || index > to) return bar
    const meterChange = changeAt(index)
    return meterChange ? { ...withoutMeterChange(bar), meterChange } : withoutMeterChange(bar)
  })

const OPENING: BarRange = { from: 0, to: 0 }

function openingTime(draft: Draft, choice: TimeChoice): Draft {
  const timeHidden = choice.timeHidden ?? inForceChange(draft, 0).hidden ?? false
  const marked = barsOf(draft)[0]?.bar.meterChange !== undefined
  const bare = marked ? withMeterChanges(draft, OPENING, () => undefined) : draft
  const next = songTime(bare, { ...choice, timeHidden })
  return timeHidden === 'x'
    ? withMeterChanges(next, OPENING, () => changeFor(next, 0, { ...choice, timeHidden }))
    : next
}

const setOneTime = (draft: Draft, bar: number, choice: TimeChoice): Draft =>
  bar === 0 ? openingTime(draft, choice) : setBarTime(draft, bar, changeFor(draft, bar, choice))

function barsInTurn(draft: Draft, range: BarRange, meters: readonly [Meter, ...Meter[]]): Draft {
  const lengths = meters.map(barTicks)
  const [first = 0, ...others] = lengths
  const each = (music: Draft) =>
    Array.from({ length: range.to - range.from + 1 }, (_, at) => at).reduceRight(
      (next, at) => setBarTicks(next, range.from + at, lengths[at % lengths.length] ?? first),
      music,
    )
  if (everyNote(draft).length === 0) return each(draft)
  if (!playsItsChords(draft)) return barsRecut(draft, range, [first, ...others])
  const fitted = each(draft)
  return { ...fitted, hands: handsFromChords(fitted) }
}

function setTurns(draft: Draft, bar: number, choice: TimeChoice, to: number): Draft {
  const { meter, others = [] } = choice
  const meters: readonly [Meter, ...Meter[]] = [meter, ...others]
  const bars = barsOf(draft)
  const last = bars.length - 1
  const full = bars[last]?.bar.ticks === wholeBars(draft)[last]
  const counted = bar === 0 && startsShort(draft, wholeBars(draft)) ? 1 : bar
  const change = changeFor(draft, bar, choice)
  const before = bar === 0 ? null : timePattern(draft, bar - 1)
  const bare = withMeterChanges(
    bar === 0 ? { ...draft, meter } : draft,
    { from: bar, to },
    () => undefined,
  )
  const cut = barsInTurn(bare, { from: counted, to }, meters)
  const end = to + barsOf(cut).length - bars.length
  const inTurn = (index: number) =>
    index < counted ? meter : (meters[(index - counted) % meters.length] ?? meter)
  const marked = withMeterChanges(cut, { from: bar, to: end }, (index) => {
    if (index > bar)
      return inTurn(index) === inTurn(index - 1) ? undefined : { meter: inTurn(index) }
    if (others.length > 0) return { ...change, with: others }
    if (bar === 0) return undefined
    return before?.meters.includes(meter) ? { ...change, with: [] } : change
  })
  const filled = to === last && full ? setBarTicks(marked, end, barTicks(inTurn(end))) : marked
  return bar === 0 ? songTime(filled, choice) : filled
}

const announcing = (draft: Draft, bar: number, choice: TimeChoice): Draft =>
  withMeterChanges(draft, { from: bar, to: bar }, () => ({
    ...changeFor(draft, bar, choice),
    with: choice.others ?? [],
  }))

export function setTime(song: Draft, bar: number, asked: TimeChoice): Draft {
  if (!takesMeter(song, bar, asked.meter) || !barsOf(song)[bar]) return song
  const inBeat = inBeatOfSong(song, bar, [asked.meter, ...(asked.others ?? [])])
  const others = asked.others?.map(inBeat) ?? []
  const choice = { ...asked, meter: inBeat(asked.meter), others }
  const opening = inBeat(song.meter)
  const draft =
    opening === song.meter ? song : songTime(song, { ...inForceTime(song), meter: opening })
  const pattern = timePattern(draft, bar)
  const announced =
    pattern !== null &&
    !pattern.turns &&
    bar > pattern.from &&
    others.length === 0 &&
    pattern.meters.includes(choice.meter)
  if (announced || (!pattern && !choice.turns)) {
    const next = setOneTime(draft, bar, choice)
    return others.length > 0 ? announcing(next, bar, choice) : next
  }
  const written = barsOf(draft).find((each) => each.index > bar && each.bar.meterChange)
  const to = pattern?.to ?? (written ? written.index - 1 : barsOf(draft).length - 1)
  if (choice.turns || others.length === 0) return setTurns(draft, bar, choice, to)
  return announcing(setTurns(draft, bar, { ...choice, others: [] }, to), bar, choice)
}
