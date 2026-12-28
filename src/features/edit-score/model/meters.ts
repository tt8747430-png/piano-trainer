import {
  barTicks,
  beatUnit,
  eighthTicks,
  beatIsDotted,
  meterSymbol,
  TICKS_PER_BEAT,
  type Meter,
  type MeterChange,
  type Tick,
} from '@piano/music'
import { finestValue } from '@piano/music/notation'
import { setBarTicks, setPickup, setPickupTicks } from './bars'
import {
  barsOf,
  forcesOf,
  isGrouping,
  retimed,
  tempoUpTo,
  withEveryStaff,
  type Draft,
  type DraftBar,
} from '@/entities/piece'
import { keptTempo, withTempo } from './settings'

const sameKind = (a: Meter, b: Meter): boolean => beatIsDotted(a) === beatIsDotted(b)

export function meterBar(draft: Draft, bar: number, meter: Meter): 'otherKind' | 'between' | null {
  if (sameKind(meter, draft.meter)) return null
  if (bar > 0) return 'otherKind'
  return rescaled(draft, meter) ? null : 'between'
}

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
  const next = withEveryStaff(
    {
      ...retimed(timed, (tick) => [Math.round(tick * factor)]),
      tempoUnit: draft.tempoUnit ?? beatUnit(draft.meter),
      sections: draft.sections.map((section) => ({
        ...section,
        systems: section.systems.map((system) =>
          system.map((bar) => ({
            ...bar,
            ticks: scale(bar.ticks),
            chords: bar.chords.map((chord) => ({ ...chord, at: scale(chord.at) })),
          })),
        ),
      })),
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

function withBarMarks(draft: Draft, change: (bar: DraftBar, index: number) => DraftBar): Draft {
  let index = 0
  return {
    ...draft,
    sections: draft.sections.map((section) => ({
      ...section,
      systems: section.systems.map((system) => system.map((bar) => change(bar, index++))),
    })),
  }
}

const withoutMeterChange = ({ meterChange: _was, ...bar }: DraftBar): DraftBar => bar

function setMeter(draft: Draft, meter: Meter): Draft {
  const was = wholeBars(draft).map((ticks) => Math.round(ticks * kindFactor(draft.meter, meter)))
  const scaled = rescaled(draft, meter)
  if (!scaled) return draft
  const { grouping: _grouping, ...rest } = scaled
  return counted(withBarMarks({ ...rest, meter }, withoutMeterChange), was)
}

const sameChange = (a: MeterChange | undefined, b: MeterChange | undefined): boolean =>
  a?.meter === b?.meter &&
  (a?.grouping ?? []).join('+') === (b?.grouping ?? []).join('+') &&
  a?.symbol === b?.symbol &&
  (a?.hidden ?? false) === (b?.hidden ?? false)

const inForceChange = (draft: Draft, index: number): MeterChange => {
  const force = forcesOf(draft)[index]
  const meter = force?.meter ?? draft.meter
  const symbol = meterSymbol(meter)
  const written = barsOf(draft)
    .slice(0, index + 1)
    .findLast(({ bar }) => bar.meterChange)?.bar.meterChange
  return (
    written ?? {
      meter,
      ...(force?.grouping ? { grouping: force.grouping } : {}),
      ...(symbol && draft.timeSymbol ? { symbol } : {}),
      ...(draft.timeHidden ? { hidden: true } : {}),
    }
  )
}

function setBarTime(draft: Draft, index: number, change: MeterChange): Draft {
  if (index < 1 || !barsOf(draft)[index] || !sameKind(change.meter, draft.meter)) return draft
  const was = wholeBars(draft)
  const before = inForceChange(draft, index - 1)
  const next = barsOf(draft).find(({ bar, index: at }) => at > index && bar.meterChange)
  const marked = withBarMarks(draft, (bar, at) => {
    if (at === index)
      return sameChange(change, before) ? withoutMeterChange(bar) : { ...bar, meterChange: change }
    if (at === next?.index && sameChange(bar.meterChange, change)) return withoutMeterChange(bar)
    return bar
  })
  return counted(marked, was)
}

export interface TimeChoice {
  readonly meter: Meter
  readonly grouping?: readonly number[] | null
  readonly timeSymbol?: boolean
  readonly timeHidden?: boolean
  readonly pickup?: Tick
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
  if (choice.timeHidden !== undefined && choice.timeHidden !== (next.timeHidden ?? false)) {
    const { timeHidden: _was, ...rest } = next
    next = choice.timeHidden ? { ...rest, timeHidden: true } : rest
  }
  if (choice.pickup !== undefined) next = setPickup(next, choice.pickup)
  return next
}

export function setTime(draft: Draft, bar: number, choice: TimeChoice): Draft {
  if (meterBar(draft, bar, choice.meter)) return draft
  if (bar === 0) return songTime(draft, choice)
  const was = inForceChange(draft, bar)
  const grouping = choice.grouping === undefined ? was.grouping : choice.grouping
  const symbol = meterSymbol(choice.meter)
  const shown =
    choice.timeSymbol === undefined ? was.symbol !== undefined : choice.timeSymbol === true
  const change: MeterChange = {
    meter: choice.meter,
    ...(grouping && isGrouping(grouping, choice.meter) ? { grouping } : {}),
    ...(symbol && shown ? { symbol } : {}),
    ...((choice.timeHidden ?? was.hidden === true) ? { hidden: true } : {}),
  }
  return setBarTime(draft, bar, change)
}
