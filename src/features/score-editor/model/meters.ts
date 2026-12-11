import {
  barTicks,
  beatUnit,
  eighthTicks,
  isCompound,
  TICKS_PER_BEAT,
  type Meter,
  type Tick,
} from '@/shared/lib/music'
import { setBarTicks, setPickup, setPickupTicks } from './bars'
import { tempoUpTo } from '@/entities/piece'
import { withEveryStaff, type Draft } from './draft'
import { keptTempo, withTempo } from './settings'
import { barsOf, sectionMeter } from './timeline'

export const sameKind = (a: Meter, b: Meter): boolean => isCompound(a) === isCompound(b)

export function meterBar(
  draft: Draft,
  section: number,
  meter: Meter,
): 'otherKind' | 'between' | null {
  if (sameKind(meter, draft.meter)) return null
  if (section > 0) return 'otherKind'
  return rescaled(draft, meter) ? null : 'between'
}

const kindFactor = (from: Meter, to: Meter): number =>
  sameKind(from, to) ? 1 : isCompound(to) ? 2 / 3 : 3 / 2

const sixtyFourth = (meter: Meter): Tick => TICKS_PER_BEAT / (isCompound(meter) ? 24 : 16)

function rescaled(draft: Draft, meter: Meter): Draft | null {
  const factor = kindFactor(draft.meter, meter)
  if (factor === 1) return draft
  const grid = sixtyFourth(meter)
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
      ...timed,
      tempoUnit: draft.tempoUnit ?? beatUnit(draft.meter),
      sections: draft.sections.map((section) => ({
        ...section,
        lines: section.lines.map((line) =>
          line.map((bar) => ({
            ...bar,
            ticks: scale(bar.ticks),
            chords: bar.chords.map((chord) => ({ ...chord, at: scale(chord.at) })),
          })),
        ),
      })),
      pedal: draft.pedal.map((event) => ({ ...event, tick: Math.round(event.tick * factor) })),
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

function inMeters(draft: Draft, meters: readonly Meter[], was: readonly Tick[]): Draft {
  const song = meters[0] ?? draft.meter
  const counted: Draft = {
    ...draft,
    meter: song,
    sections: draft.sections.map((section, index) => {
      const { meter: _own, ...heading } = section.heading
      const meter = meters[index] ?? song
      return { ...section, heading: meter === song ? heading : { ...heading, meter } }
    }),
  }
  return barsOf(counted).reduceRight((music, { bar, section }, index) => {
    const meter = meters[section] ?? song
    const from = was[section] ?? barTicks(song)
    const to = barTicks(meter)
    if (from === to) return music
    if (index === 0 && bar.ticks < from) {
      const pickup = pickupIn(bar.ticks, to, meter)
      return pickup === bar.ticks ? music : setPickupTicks(music, pickup)
    }
    return setBarTicks(music, index, bar.ticks === from || bar.ticks > to ? to : bar.ticks)
  }, counted)
}

const wholeBars = (draft: Draft): Tick[] =>
  draft.sections.map((_, section) => barTicks(sectionMeter(draft, section)))

export function setMeter(draft: Draft, meter: Meter): Draft {
  const was = wholeBars(draft)
  const meters = draft.sections.map(() => meter)
  if (meters.every((each, section) => each === sectionMeter(draft, section))) return draft
  const scaled = rescaled(draft, meter)
  if (!scaled) return draft
  return inMeters(
    scaled,
    meters,
    was.map((ticks) => Math.round(ticks * kindFactor(draft.meter, meter))),
  )
}

export function setSectionMeter(draft: Draft, index: number, meter: Meter): Draft {
  if (!draft.sections[index] || !sameKind(meter, draft.meter)) return draft
  const was = sectionMeter(draft, index)
  let running = true
  const meters = draft.sections.map((_, section) => {
    const own = sectionMeter(draft, section)
    if (section < index || !running) return own
    if (own !== was) {
      running = false
      return own
    }
    return meter
  })
  if (meters.every((each, section) => each === sectionMeter(draft, section))) return draft
  return inMeters(draft, meters, wholeBars(draft))
}

export interface TimeChoice {
  readonly meter: Meter
  readonly timeSymbol?: boolean
  readonly pickup?: Tick
}

export function setTime(draft: Draft, section: number, choice: TimeChoice): Draft {
  if (meterBar(draft, section, choice.meter)) return draft
  let next = draft
  if (choice.meter !== sectionMeter(draft, section))
    next =
      section === 0 ? setMeter(next, choice.meter) : setSectionMeter(next, section, choice.meter)
  if (choice.timeSymbol !== undefined && choice.timeSymbol !== (next.timeSymbol ?? false)) {
    const { timeSymbol: _was, ...rest } = next
    next = choice.timeSymbol ? { ...rest, timeSymbol: true } : rest
  }
  if (section === 0 && choice.pickup !== undefined) next = setPickup(next, choice.pickup)
  return next
}
