import { oncePer } from '@/shared/lib'
import type { PlacedNote } from '@piano/music/arrangement'
import {
  HAND_IDS,
  isHandLayer,
  barMeter,
  barsInTime,
  barsOf,
  runsWithin,
  forcesOf,
  fullLayout,
  type LayoutFormat,
  isNoteLayer,
  layerStaff,
  staffLayer,
  type Draft,
  type DraftSection,
  type Layer,
  type NoteLayer,
  type PlacedBar,
  totalTicks,
  placedRest,
  placedSpan,
  startsRun,
  meterChangeAt,
} from '@/entities/piece'
import { draftPickup, notesOf } from '@/features/edit-score'
import {
  acrossOneSystem,
  barLabels,
  type BarLabel,
  type BarNumbering,
  type LabelledBar,
  type ScoreLayout,
} from '@piano/ui/score'
import {
  clefsInForce,
  HOME_CLEF,
  isSplitBar,
  barMarksOf,
  printedBarNumber,
  rehearsalTexts,
  sameKey,
  beatsPerBar,
  chordSymbol,
  NOTE_VOICES,
  TICKS_PER_BEAT,
  voiceOf,
  type NoteLyrics,
  timeSignature,
  type PedalEvent,
  type Tick,
  type TimeSignature,
  pedalsHeldAt,
} from '@piano/music'
import {
  BAR_MARK_KINDS,
  barRef,
  moveOf,
  musicMoved,
  REST,
  restPlace,
  TEXT,
  isSingleStaff,
  isStaffId,
  singleStaff,
  staffOf,
  staffPlace,
  heldWords,
  sungLines,
  suspensionsOf,
  breakSystems,
  type StaffId,
  type BarsPerSystem,
  type SystemRoom,
  type TimedMusic,
  type TimedNote,
  type PlacedSuspension,
} from '@piano/music/notation'

import type { MeasuredBars } from './sheet-measures'

export interface SystemBars {
  readonly section: number
  readonly system: number
  readonly bars: readonly PlacedBar[]
  readonly start: number
  readonly labels: readonly BarLabel[]
  readonly pickup: boolean
  readonly numbers: readonly number[]
}

type UnlabelledSystem = Omit<SystemBars, 'labels' | 'pickup' | 'numbers'>

const named = ({ pattern: _pattern, ...mark }: DraftSection['mark']) => JSON.stringify(mark)

const sameMark =
  (draft: Draft) =>
  (before: number, now: number): boolean => {
    const a = draft.sections[before]?.mark
    const b = draft.sections[now]?.mark
    return before === now || (a !== undefined && b !== undefined && named(a) === named(b))
  }

function labelled(
  draft: Draft,
  systems: readonly UnlabelledSystem[],
  numbering: BarNumbering,
): SystemBars[] {
  const bars: LabelledBar[] = barsOf(draft).map((placed) => ({
    section: placed.section,
    ...(placed.index === 0 ? { tempo: draft.tempo } : {}),
    ...(placed.bar.uncounted ? { uncounted: true } : {}),
    ...(placed.bar.numberFrom ? { numberFrom: placed.bar.numberFrom } : {}),
  }))
  const pickup = draftPickup(draft)
  const numbers = bars.map((_, index) => printedBarNumber(bars, index, pickup))
  return systems.map((system) => {
    const first = system.bars[0]?.index ?? 0
    return {
      ...system,
      labels: barLabels(
        bars,
        first,
        first + system.bars.length,
        pickup,
        sameMark(draft),
        numbering,
      ),
      pickup,
      numbers,
    }
  })
}

export function systemsOf(
  draft: Draft,
  layout: LayoutFormat | undefined,
  fit?: SystemRoom & MeasuredBars,
): SystemBars[] {
  const cut = draftSystems(draft, fit?.perSystem).flatMap((system, index, { length }) => {
    if (!fit) return [system]
    const sizes = breakSystems(
      system.bars.map((placed) => fit.widths[placed.index] ?? 0),
      fit,
      {
        pickup: index === 0 && draftPickup(draft),
        last: index === length - 1,
        leads: system.bars.map((placed) => fit.leads[placed.index] ?? 0),
      },
    )
    let at = 0
    return sizes.map((size) => {
      const bars = system.bars.slice(at, at + size)
      at += size
      return { ...system, bars, start: bars[0]?.start ?? system.start }
    })
  })
  return labelled(draft, cut, fullLayout(layout).barNumbers)
}

function draftSystems(draft: Draft, perSystem: BarsPerSystem = 'fit'): UnlabelledSystem[] {
  const systems: UnlabelledSystem[] = []
  for (const placed of barsOf(draft)) {
    const current = systems.at(-1)
    const before = current?.bars.at(-1)
    if (current && before && !startsRun(placed, before, perSystem)) {
      systems[systems.length - 1] = { ...current, bars: [...current.bars, placed] }
    } else {
      systems.push({
        section: placed.section,
        system: placed.system,
        bars: [placed],
        start: placed.start,
      })
    }
  }
  return systems
}

export function oneSystem(draft: Draft, layout: LayoutFormat | undefined): SystemBars[] {
  const bars = barsOf(draft)
  const numbering = acrossOneSystem(fullLayout(layout).barNumbers)
  return bars.length === 0
    ? []
    : labelled(draft, [{ section: 0, system: 0, bars, start: 0 }], numbering)
}

export const systemEnd = ({ start, bars }: Pick<SystemBars, 'start' | 'bars'>): Tick => {
  const last = bars.at(-1)
  return last ? last.start + last.bar.ticks : start
}

const playedBy = (layer: NoteLayer): Pick<TimedNote, 'hand' | 'staff'> =>
  isSingleStaff(layer) ? { hand: 'staff', staff: staffPlace(layer) } : { hand: layer }

function sounding(
  notes: readonly PlacedNote[],
  layer: NoteLayer,
  from: number,
  to: number,
  lyrics: boolean,
): TimedNote[] {
  return notes
    .filter((n) => n.startTick < to && n.startTick + n.durationTicks > from)
    .map((n) => ({
      midi: n.midi,
      spelled: n.spelled,
      ...playedBy(layer),
      startTick: n.startTick - from,
      durationTicks: n.durationTicks,
      ...(n.finger === undefined ? {} : { finger: n.finger }),
      ...(n.marks ? { marks: n.marks } : {}),
      ...(lyrics && n.lyrics ? { lyrics: n.lyrics } : {}),
      ...(n.voice ? { voice: n.voice } : {}),
      ...(n.cross ? { cross: n.cross } : {}),
      ...(n.courtesy ? { courtesy: n.courtesy } : {}),
    }))
}

function heldSuspensions(
  draft: Draft,
  layers: readonly NoteLayer[],
  from: Tick,
  to: Tick,
): PlacedSuspension[] {
  const ended = layers.flatMap((layer) =>
    notesOf(draft, layer)
      .filter((n) => n.marks?.figures && n.startTick + n.durationTicks <= from)
      .map((n) => ({ ...n, ...playedBy(layer) })),
  )
  const rests = draft.rests
    .filter((rest) => layers.includes(rest.layer) && rest.marks.figures && rest.startTick < from)
    .map((rest) => placedRest(rest))
  return suspensionsOf({ notes: ended, rests, meter: draft.meter })
    .filter((each) => each.to >= from && each.to < to)
    .map((each) => ({ ...each, from: each.from - from, to: each.to - from }))
}

const sungStaves = (draft: Draft) => [
  ...draft.staves.map(({ notes }, place) => ({ staff: singleStaff(place), notes })),
  ...(draft.leadSheet
    ? []
    : HAND_IDS.map((hand) => ({ staff: staffOf(playedBy(hand)), notes: draft.hands[hand] }))),
]

const sungNotesOf = oncePer((draft: Draft) =>
  sungStaves(draft).flatMap(({ staff, notes }) =>
    notes.flatMap(({ lyrics, startTick }) => (lyrics ? [{ staff, lyrics, startTick }] : [])),
  ),
)

const voicesHoldingWords = oncePer((draft: Draft) =>
  sungStaves(draft).flatMap(({ staff, notes }) =>
    NOTE_VOICES.flatMap((layer) => {
      const own = notes.filter((n) => voiceOf(n) === layer)
      if (!own.some(({ lyrics }) => lyrics?.some((syllable) => syllable && syllable.held > 0)))
        return []
      const words = new Map<Tick, NoteLyrics | undefined>()
      for (const { startTick, lyrics } of own) words.set(startTick, lyrics ?? words.get(startTick))
      return [...words]
        .toSorted(([a], [b]) => a - b)
        .map(([startTick, lyrics]) => ({ staff, layer, lyrics, startTick }))
    }),
  ),
)

export const layerOfNote = (n: Pick<TimedNote, 'hand' | 'staff'>): NoteLayer =>
  staffLayer(staffOf(n))

export function layerAt(y: number, layout: ScoreLayout, chordSymbols: boolean): Layer {
  if (y < 0 && chordSymbols) return 'chords'
  const drawn = Object.entries(layout.staves)
    .flatMap(([staff, box]) => (box && isStaffId(staff) ? [{ staff, ...box }] : []))
    .sort((a, b) => a.top - b.top)
  const at = drawn.findLast((each, index) => {
    const above = drawn[index - 1]
    return !above || y >= (above.bottom + each.top) / 2
  })
  return staffLayer(at?.staff ?? 'treble')
}

export function staffOfLayer(staves: ScoreLayout['staves'], layer: Layer): StaffBox | undefined {
  if (layer === 'chords') return undefined
  const staff = layerStaff(layer)
  const box = staves[staff]
  return box ? { staff, ...box } : undefined
}

export interface StaffBox {
  readonly staff: StaffId
  readonly top: number
  readonly bottom: number
}

export function stavesSpan(boxes: readonly StaffBox[]): StaffBox | undefined {
  const [first, ...rest] = boxes
  return rest.reduce<StaffBox | undefined>(
    (all, box) =>
      all && {
        staff: all.staff,
        top: Math.min(all.top, box.top),
        bottom: Math.max(all.bottom, box.bottom),
      },
    first,
  )
}

function systemPedal(draft: Draft, from: Tick, to: Tick): { pedal?: PedalEvent[] } {
  const last = to >= totalTicks(draft)
  const held = pedalsHeldAt(draft.pedal, from)
  const own = draft.pedal.filter(({ tick }) => tick >= from && (tick < to || (last && tick === to)))
  const pedal = [...held, ...own].map(({ tick, ...rest }) => ({ ...rest, tick: tick - from }))
  return pedal.length > 0 ? { pedal } : {}
}

const isSplit = (draft: Draft, index: number): boolean =>
  isSplitBar(barsInTime(draft), index, draft.meter)

const clefsOf = oncePer((draft: Draft) => clefsInForce(barsOf(draft).map(({ bar }) => bar)))

const rehearsalsOf = oncePer((draft: Draft) =>
  rehearsalTexts(
    barsOf(draft).map(({ bar }) => bar),
    draftPickup(draft),
  ),
)

export function systemMusic(
  draft: Draft,
  layout: LayoutFormat | undefined,
  system: SystemBars,
  lyrics = true,
  transposing = false,
): TimedMusic {
  const from = system.start
  const to = systemEnd(system)
  const piano = !draft.leadSheet
  const notes = [
    ...draft.staves.flatMap((staff, place) =>
      sounding(staff.notes, singleStaff(place), from, to, lyrics),
    ),
    ...(piano
      ? HAND_IDS.flatMap((hand) => sounding(draft.hands[hand], hand, from, to, lyrics))
      : []),
  ]
  const ossia = piano
    ? HAND_IDS.flatMap((hand) => sounding(draft.ossia?.[hand] ?? [], hand, from, to, false))
    : []
  const shown = (layer: NoteLayer) => piano || !isHandLayer(layer)
  const systemSpans = (ossia: boolean) =>
    draft.spans
      .filter(
        (span) =>
          (span.ossia === true) === ossia && shown(span.layer) && span.from < to && span.to >= from,
      )
      .map((span) => placedSpan(span, from))
  const spans = systemSpans(false)
  const suspensionsHeld = heldSuspensions(
    draft,
    [...draft.staves.map((_, place) => singleStaff(place)), ...(piano ? HAND_IDS : [])],
    from,
    to,
  )
  const sung = lyrics
    ? sungLines(
        sungNotesOf(draft).map(({ startTick, ...note }) => ({ ...note, before: startTick < from })),
      )
    : {}
  const held = lyrics
    ? heldWords(voicesHoldingWords(draft).filter(({ startTick }) => startTick < from))
    : []
  const ossiaSpans = systemSpans(true)
  const rests = draft.rests
    .filter((rest) => shown(rest.layer) && rest.startTick >= from && rest.startTick < to)
    .map((rest) => placedRest(rest, from))
  const [first] = system.bars
  const inForce = first ? clefsOf(draft)[first.index] : undefined
  const moves = layout?.moves ?? {}
  const verses = Object.entries(moves).flatMap(([ref, parts]) => {
    const verse = /^verse@(\d+)$/.exec(ref)?.[1]
    return verse !== undefined && parts[TEXT] ? [[`verse${verse}`, parts[TEXT]] as const] : []
  })
  const restMoves = Object.entries(moves).flatMap(([ref, parts]) => {
    const [, layer, tick] = /^(\w+)@(\d+)$/.exec(ref) ?? []
    return layer !== undefined && isNoteLayer(layer) && parts[REST]
      ? [{ staff: layerStaff(layer), tick: Number(tick), offset: parts[REST] }]
      : []
  })
  const forces = forcesOf(draft)
  const rehearsals = rehearsalsOf(draft)
  const bars = system.bars.map(({ start, bar, index: at }, index) => {
    const startTick = start - from
    const rehearsal = rehearsals.get(at)
    const force = forces[at]
    const key = force && !sameKey(force.key, draft.key) ? force.key : null
    const meter = force && force.meter !== draft.meter ? force.meter : null
    const places = Object.fromEntries([
      ...BAR_MARK_KINDS.flatMap((kind) => {
        const place = moveOf(moves, barRef(at), kind)
        return place ? [[kind, place]] : []
      }),
      ...verses,
      ...restMoves.flatMap(({ staff, tick, offset }) =>
        tick >= start && tick < start + bar.ticks ? [[restPlace(staff, tick - from), offset]] : [],
      ),
    ])
    return {
      startTick,
      beats: bar.ticks / TICKS_PER_BEAT,
      ...(isSplit(draft, at) ? { split: true as const } : {}),
      ...(index === 0 && start === 0 ? { tempo: draft.tempo } : {}),
      ...barMarksOf(bar),
      ...(rehearsal ? { rehearsal } : {}),
      ...(Object.keys(places).length > 0 ? { places } : {}),
      ...(key ? { key } : {}),
      ...(meter ? { meter } : {}),
      ...(force?.grouping ? { grouping: force.grouping } : {}),
      ...(force?.timeAnnounced ? { timeAnnounced: true as const } : {}),
      ...(index === 0 && inForce && inForce !== HOME_CLEF
        ? { clefs: inForce }
        : bar.clefs
          ? { clefs: bar.clefs }
          : {}),
    }
  })
  const chords = system.bars.flatMap(({ start, bar }) =>
    bar.chords.map(({ at, chord, look }) => ({
      startTick: start - from + at,
      symbol: chordSymbol(chord),
      ...(look ? { look } : {}),
    })),
  )
  const opening = system.bars[0]?.index ?? 0
  const marked = meterChangeAt(draft, opening)
  const symbolShown = marked ? marked.symbol !== undefined : draft.timeSymbol === true
  return musicMoved(
    {
      key: draft.key,
      meter: draft.meter,
      ...(symbolShown ? { timeSymbol: true } : {}),
      ...(draft.timeHidden ? { timeHidden: true } : {}),
      ...(draft.tempoUnit ? { tempoUnit: draft.tempoUnit } : {}),
      ...(draft.tempoText ? { tempoText: draft.tempoText } : {}),
      ...(draft.tempoTo ? { tempoTo: draft.tempoTo } : {}),
      bars,
      notes,
      ...(ossia.length > 0 ? { ossia } : {}),
      ...(spans.length > 0 ? { spans } : {}),
      ...(ossiaSpans.length > 0 ? { ossiaSpans } : {}),
      ...(rests.length > 0 ? { rests } : {}),
      ...(suspensionsHeld.length > 0 ? { suspensionsHeld } : {}),
      chords,
      ...(draft.staves.length > 0
        ? {
            staves: draft.staves.map(({ clef, transposition, extra }) => ({
              clef,
              ...(transposing && transposition ? { transposition } : {}),
              ...(extra
                ? {
                    extra: {
                      ...extra,
                      bars: runsWithin(extra.bars, {
                        first: opening,
                        last: opening + system.bars.length - 1,
                      }),
                    },
                  }
                : {}),
            })),
          }
        : {}),
      ...(Object.keys(sung).length > 0 ? { sungLines: sung } : {}),
      ...(held.length > 0 ? { heldWords: held } : {}),
      ...(piano ? {} : { piano: false }),
      ...(draft.pianoAt === undefined ? {} : { pianoAt: draft.pianoAt }),
      ...systemPedal(draft, from, to),
      ...(from > 0 ? { continued: true } : {}),
    },
    moves,
    from,
  )
}

export function timeBeforeSystem(draft: Draft, system: SystemBars): TimeSignature | undefined {
  const index = system.bars[0]?.index ?? 0
  const before = barsOf(draft)[index - 1]
  if (!before) return undefined
  const meter = barMeter(draft, before.index)
  const full = beatsPerBar(meter)
  const beats = before.bar.ticks / TICKS_PER_BEAT
  return timeSignature(isSplit(draft, before.index) ? full : beats, meter)
}
