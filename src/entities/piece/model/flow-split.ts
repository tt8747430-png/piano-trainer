import type { PlacedNote } from '@piano/music/arrangement'
import { runsWithin } from './extra-staves'
import { rebarred, resectioned, retimed } from './rebar'
import {
  eachPedal,
  numberFromPickup,
  pedalsHeldAt,
  rehearsalPlaces,
  spanAt,
  voiceOf,
  type PedalEvent,
  type RehearsalMark,
  type Tick,
  onOneStaff,
} from '@piano/music'
import { staffPlace } from '@piano/music/notation'
import { isHandLayer } from './layers'
import {
  readDraft,
  spanOf,
  writeDraft,
  type Draft,
  type DraftBar,
  type DraftSection,
  type DraftSpan,
} from './draft'
import type { PieceMusic } from './music'
import { barsOf, forcesOf, startsOnPickup } from './timeline'
import { tempoInForce } from './tempo-in-force'
import type { HandId } from './parse-hands'

interface Window {
  readonly start: Tick
  readonly end: Tick
}

export interface BarSpan {
  readonly from: number
  readonly to: number
}

const within = (tick: Tick, { start, end }: Window): boolean => tick >= start && tick < end

const notesIn = (notes: readonly PlacedNote[], window: Window): PlacedNote[] =>
  notes.flatMap((note) => {
    const end = Math.min(note.startTick + note.durationTicks, window.end)
    if (within(note.startTick, window))
      return [
        { ...note, startTick: note.startTick - window.start, durationTicks: end - note.startTick },
      ]
    if (note.startTick > window.start || end <= window.start) return []
    const { finger: _finger, marks: _marks, lyrics: _lyrics, courtesy: _courtesy, ...held } = note
    return [{ ...held, startTick: 0, durationTicks: end - window.start }]
  })

const layerNotes = ({ hands, ossia, staves }: Draft, { layer, ossia: above }: DraftSpan) =>
  isHandLayer(layer)
    ? ((above ? ossia?.[layer] : hands[layer]) ?? [])
    : (staves[staffPlace(layer)]?.notes ?? [])

function endIn(draft: Draft, span: DraftSpan, { end }: Window): Tick | undefined {
  if (span.to < end) return span.to
  if (span.kind === 'hairpin') return end
  if (span.kind !== 'slur') return undefined
  const starts = layerNotes(draft, span)
    .filter((note) => voiceOf(note) === voiceOf(span))
    .map((note) => note.startTick)
    .filter((tick) => tick > span.from && tick < end)
  return starts.length > 0 ? Math.max(...starts) : undefined
}

function spanIn(draft: Draft, span: DraftSpan, window: Window): DraftSpan[] {
  const to = within(span.from, window) ? endIn(draft, span, window) : undefined
  if (to === undefined) return []
  return [
    {
      ...spanAt(
        to === span.to ? spanOf(span) : onOneStaff(spanOf(span)),
        span.from - window.start,
        to - window.start,
      ),
      layer: span.layer,
      ...(span.ossia ? { ossia: true } : {}),
    },
  ]
}

function pedalIn(pedal: readonly PedalEvent[], { start, end }: Window): PedalEvent[] {
  const held = pedalsHeldAt(pedal, start)
  const pressed = pedal.flatMap((event): PedalEvent[] => {
    if (!within(event.tick, { start, end })) return []
    const at = { ...event, tick: event.tick - start }
    if (at.tick > 0 || !held.some((each) => each.pedal === event.pedal)) return [at]
    return event.kind === 'up' ? [] : [{ ...at, kind: 'down' }]
  })
  const again = held
    .filter((each) => !pedal.some(({ tick, pedal: own }) => tick === start && own === each.pedal))
    .map(({ offset: _offset, ...event }): PedalEvent => ({ ...event, tick: 0, kind: 'down' }))
  return eachPedal([...again, ...pressed], (own) => [
    ...own,
    ...pedalsHeldAt(own, end - start).map(
      ({ offset: _offset, level: _level, ...event }): PedalEvent => ({
        ...event,
        tick: end - start,
        kind: 'up',
      }),
    ),
  ])
}

function sectionsIn(draft: Draft, from: number, to: number): DraftSection[] {
  let index = 0
  return draft.sections.flatMap((section) => {
    const systems = section.systems.flatMap((system) => {
      const kept = system.filter(() => {
        const at = index++
        return at >= from && at <= to
      })
      return kept.length > 0 ? [kept] : []
    })
    return systems.length > 0 ? [{ ...section, systems }] : []
  })
}

function opening(bar: DraftBar): DraftBar {
  const { meterChange: _meter, keyChange: _key, tempoChanges, ...rest } = bar
  const later = (tempoChanges ?? []).filter((change) => (change.at ?? 0) > 0)
  return later.length > 0 ? { ...rest, tempoChanges: later } : rest
}

function withOpening(sections: DraftSection[]): DraftSection[] {
  const [first, ...others] = sections
  const [system, ...systems] = first?.systems ?? []
  const [bar, ...bars] = system ?? []
  if (!first || !bar) return sections
  return [{ ...first, systems: [[opening(bar), ...bars], ...systems] }, ...others]
}

function openingTempo(draft: Draft, tick: Tick): Pick<Draft, 'tempo' | 'tempoUnit' | 'tempoText'> {
  const { tempo, unit, text } = tempoInForce(draft, tick)
  return { tempo, ...(unit ? { tempoUnit: unit } : {}), ...(text ? { tempoText: text } : {}) }
}

const extrasWithin = (draft: Draft, first: number, last: number): Draft => ({
  ...draft,
  staves: draft.staves.map((staff) =>
    staff.extra
      ? {
          ...staff,
          extra: { ...staff.extra, bars: runsWithin(staff.extra.bars, { first, last }) },
        }
      : staff,
  ),
})

function placesWithin(draft: Draft, { from, to }: BarSpan): Draft {
  const placed = barsOf(draft).slice(from, to + 1)
  const [first] = placed
  const last = placed.at(-1)
  if (!first || !last) return draft
  const window = { start: first.start, end: last.start + last.bar.ticks }
  const sections = draft.sections.flatMap((section, at) => section.systems.flat().map(() => at))
  const timed = retimed(draft, (tick) => (within(tick, window) ? [tick - window.start] : []))
  return rebarred(
    resectioned(timed, [...new Set(sections.slice(from, to + 1))]),
    placed.map(({ index }) => [index]),
  )
}

function openingSign(draft: Draft, bar: number): Pick<Draft, 'timeSymbol' | 'timeHidden'> {
  const change = barsOf(draft)
    .slice(0, bar + 1)
    .findLast((each) => each.bar.meterChange)?.bar.meterChange
  const symbol = change ? change.symbol : draft.timeSymbol
  const hidden = change ? change.hidden : draft.timeHidden
  return { ...(symbol ? { timeSymbol: true } : {}), ...(hidden ? { timeHidden: true } : {}) }
}

function barsBetween(draft: Draft, from: number, to: number): Draft {
  const placed = barsOf(draft)
  const first = placed[from]
  const last = placed[to]
  if (from === 0 || !first || !last) {
    const window = { start: 0, end: last ? last.start + last.bar.ticks : 0 }
    return cut(draft, window, sectionsIn(draft, 0, to))
  }
  const force = forcesOf(draft)[from]
  const {
    timeSymbol: _symbol,
    timeHidden: _hidden,
    grouping: _grouping,
    tempoTo: _tempoTo,
    tempoUnit: _unit,
    tempoText: _text,
    ...rest
  } = draft
  return cut(
    {
      ...rest,
      key: force?.key ?? draft.key,
      meter: force?.meter ?? draft.meter,
      ...(force?.grouping ? { grouping: force.grouping } : {}),
      ...openingSign(draft, from),
      ...openingTempo(draft, first.start),
    },
    { start: first.start, end: last.start + last.bar.ticks },
    withOpening(sectionsIn(draft, from, to)),
  )
}

function cut(draft: Draft, window: Window, sections: DraftSection[]): Draft {
  const handNotes = (hands: Readonly<Partial<Record<HandId, readonly PlacedNote[]>>>) => ({
    ...(hands.rh ? { rh: notesIn(hands.rh, window) } : {}),
    ...(hands.lh ? { lh: notesIn(hands.lh, window) } : {}),
  })
  const ossia = draft.ossia ? handNotes(draft.ossia) : undefined
  return {
    ...draft,
    sections,
    staves: draft.staves.map((staff) => ({ ...staff, notes: notesIn(staff.notes, window) })),
    hands: { rh: notesIn(draft.hands.rh, window), lh: notesIn(draft.hands.lh, window) },
    ...(ossia ? { ossia } : {}),
    spans: draft.spans.flatMap((span) => spanIn(draft, span, window)),
    rests: draft.rests
      .filter((rest) => within(rest.startTick, window))
      .map((rest) => ({ ...rest, startTick: rest.startTick - window.start })),
    pedal: pedalIn(draft.pedal, window),
  }
}

export function musicSplitAt(music: PieceMusic, starts: readonly number[]): PieceMusic[] {
  const draft = readDraft(music)
  const count = barsOf(draft).length
  const firsts = [0, ...starts.filter((bar) => bar > 0 && bar < count)]
  return firsts.map((from, i) => {
    const to = (firsts[i + 1] ?? count) - 1
    return writeDraft(barsBetween(extrasWithin(draft, from, to), from, to))
  })
}

const rehearsalsKept = (draft: Draft, places: ReadonlyMap<number, RehearsalMark>): Draft => {
  let index = -1
  return {
    ...draft,
    sections: draft.sections.map((section) => ({
      ...section,
      systems: section.systems.map((bars) =>
        bars.map((bar) => {
          index += 1
          const place = places.get(index)
          return place && bar.rehearsalMark?.count !== 'bars'
            ? { ...bar, rehearsalMark: place }
            : bar
        }),
      ),
    })),
  }
}

export function musicOfBars(music: PieceMusic, { from, to }: BarSpan): PieceMusic {
  const draft = readDraft(music)
  const cutOut = barsBetween(placesWithin(draft, { from, to }), from, to)
  if (from === 0) return writeDraft(cutOut)
  const whole = barsOf(draft).map(({ bar }) => bar)
  const pickup = startsOnPickup(draft)
  const places = [...rehearsalPlaces(whole, pickup)].map(
    ([bar, place]): [number, RehearsalMark] => [bar - from, place],
  )
  const passage = rehearsalsKept(cutOut, new Map(places))
  const number = numberFromPickup(whole, from, pickup)
  const [first, ...sections] = passage.sections
  const [system = [], ...systems] = first?.systems ?? []
  const [bar, ...bars] = system
  if (!first || !bar) return writeDraft(passage)
  return writeDraft({
    ...passage,
    sections: [
      { ...first, systems: [[{ ...bar, numberFrom: number }, ...bars], ...systems] },
      ...sections,
    ],
  })
}
