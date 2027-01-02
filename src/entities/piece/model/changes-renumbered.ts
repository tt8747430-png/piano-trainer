import type { BarRun, Tick } from '@piano/music'
import { isCount, isRecord, listOf, recordOf } from '@/shared/lib'
import { barPrint, barsOf, barsOfLine, linesOf, textOfBars } from './bar-prints'
import { NO_CHORD } from './bar-tokens'
import { beatsText } from './beats'
import { barMove, pedalMoved, type BarMove } from './bar-moves'
import { barTicksOf } from './chart'
import { runsHeld } from './extra-staves'
import { FIRST_FLOW } from './flows'
import { placesShown, type PlacedSong } from './movement-places'
import { savedPlayers } from './players'
import { layoutsRebarred, layoutsResectioned, layoutsRetimed, playersRebarred } from './rebar'
import { musicOfSaved } from './saved-music'
import { savedSongLayouts } from './song-layouts'
import {
  changesBetween,
  fieldsWith,
  flowsOf,
  flowWith,
  isWholeFlow,
  SONG_FIELDS,
  STAFF_FIELDS,
  WHOLE_FLOW_FIELDS,
  type Body,
} from './music-changes'
import type {
  BarPrints,
  FieldChanges,
  FlowCast,
  FlowChanges,
  FlowId,
  FlowPrints,
  Hand,
  HandsChanges,
  MusicChanges,
  MusicPrints,
  Player,
  SongLayouts,
  TextChanges,
} from './types'

const SILENT_BAR = '-'
const SILENT = barPrint(SILENT_BAR)
const NO_HEAD = barPrint('')
const HELD_TO_THE_END = /[\s|]+$/

interface Cell {
  readonly print: string
  readonly text?: string
}

interface ChordCell extends Cell {
  readonly starts: boolean
  readonly head: string
}

interface Grid {
  readonly chords: readonly ChordCell[]
  readonly hands: Readonly<Record<Hand, readonly Cell[]>>
  readonly ossia: Readonly<Record<Hand, readonly Cell[]>>
  readonly staves: readonly (readonly Cell[])[]
}

interface Line {
  readonly head: string
  readonly bars: readonly Cell[]
}

const written = (text: string): Cell => ({ print: barPrint(text), text })
const printed = (print: string): Cell => ({ print })

const chordsOf = (lines: readonly Line[]): readonly ChordCell[] =>
  lines.flatMap(({ head, bars }) =>
    bars.map((bar, at) => ({ ...bar, starts: at === 0, head: at === 0 ? head : NO_HEAD })),
  )

interface Side {
  readonly lines: readonly Line[]
  readonly grid: Grid
}

const sideOf = (lines: readonly Line[], rest: Omit<Grid, 'chords'>): Side => ({
  lines,
  grid: { chords: chordsOf(lines), ...rest },
})

class Texts {
  readonly #texts = new Map<string, string>()

  write(text: string): Cell {
    const cell = written(text)
    this.#texts.set(cell.print, text)
    return cell
  }

  line(text: string): Line {
    const { head, bars } = barsOfLine(text)
    return { head: this.write(head).print, bars: bars.map((bar) => this.write(bar)) }
  }

  of(cell: Cell | undefined): string | undefined {
    return cell && (cell.text ?? this.#texts.get(cell.print))
  }

  ofPrint(print: string): string {
    return this.#texts.get(print) ?? ''
  }
}

function sideOfMusic(flow: Body, texts: Texts): Side {
  const cells = (text: unknown) => barsOf(text).map((bar) => texts.write(bar))
  const hands = (value: unknown) => {
    const { rh, lh } = recordOf(value)
    return { rh: cells(rh), lh: cells(lh) }
  }
  return sideOf(
    linesOf(flow.lines).map((line) => texts.line(line)),
    {
      hands: hands(flow.hands),
      ossia: hands(flow.ossia),
      staves: listOf(flow.staves).map((staff) => cells(recordOf(staff).notes)),
    },
  )
}

const cellsOf = (prints: BarPrints): readonly Cell[] => prints.map(printed)

function sideOfPrints(prints: FlowPrints, lines: readonly Line[]): Side {
  return sideOf(lines, {
    hands: { rh: cellsOf(prints.hands.rh), lh: cellsOf(prints.hands.lh) },
    ossia: { rh: cellsOf(prints.ossia.rh), lh: cellsOf(prints.ossia.lh) },
    staves: prints.staves.map(cellsOf),
  })
}

const lineKnownWhole = (prints: BarPrints): boolean => prints.length === 1

function linesOfPrints(
  prints: readonly BarPrints[],
  now: readonly string[],
  texts: Texts,
): readonly Line[] | null {
  const lines: Line[] = []
  for (const line of prints) {
    const [head = NO_HEAD, ...bars] = line
    const same = lineKnownWhole(line) ? now.find((each) => barPrint(each) === head) : undefined
    if (lineKnownWhole(line) && same === undefined) return null
    lines.push(same === undefined ? { head, bars: cellsOf(bars) } : texts.line(same))
  }
  return lines
}

function changed<Value>(
  was: readonly Value[],
  changes: TextChanges | undefined,
  read: (text: string) => Value,
): readonly Value[] {
  if (!changes) return was
  return Array.from({ length: changes.length ?? was.length }, (_, at) => {
    const text = changes.at?.[at]
    return text === undefined ? (was[at] ?? read('')) : read(text)
  })
}

function sideWith(was: Side, changes: FlowChanges, texts: Texts): Side {
  const cleared = (field: string) => changes.cleared?.includes(field) === true
  const cells = (cell: readonly Cell[], change: TextChanges | undefined) =>
    changed(cell, change, (text) => texts.write(text.trim()))
  const hands = (field: 'hands' | 'ossia') => {
    const change: HandsChanges | undefined = changes[field]
    const of = (hand: Hand) =>
      cleared(field) || change?.cleared?.includes(hand)
        ? []
        : cells(was.grid[field][hand], change?.[hand])
    return { rh: of('rh'), lh: of('lh') }
  }
  const { staves } = changes
  return sideOf(
    changed(was.lines, changes.lines, (text) => texts.line(text)),
    {
      hands: hands('hands'),
      ossia: hands('ossia'),
      staves: cleared('staves')
        ? []
        : Array.from({ length: staves?.length ?? was.grid.staves.length }, (_, at) =>
            cells(was.grid.staves[at] ?? [], staves?.at?.[at]?.notes),
          ),
    },
  )
}

type Alike = (from: number, to: number) => number

function aligned(from: number, to: number, alike: Alike): ReadonlyMap<number, number> {
  const pairs = new Map<number, number>()
  let start = 0
  while (start < from && start < to && alike(start, start) === 1) {
    pairs.set(start, start)
    start += 1
  }
  let end = 0
  while (end < from - start && end < to - start && alike(from - 1 - end, to - 1 - end) === 1) {
    pairs.set(from - 1 - end, to - 1 - end)
    end += 1
  }
  const rows = from - start - end
  const cols = to - start - end
  if (rows <= 0 || cols <= 0) return pairs
  const inPlace = 1 / (rows + cols + 1) / 2
  const width = cols + 1
  const best = new Float64Array((rows + 1) * width)
  const worth = new Float64Array(rows * cols)
  const at = (row: number, col: number): number => best[row * width + col] ?? 0
  const paired = (row: number, col: number): number =>
    (worth[row * cols + col] ?? 0) + at(row + 1, col + 1)
  for (let row = rows - 1; row >= 0; row -= 1)
    for (let col = cols - 1; col >= 0; col -= 1) {
      worth[row * cols + col] = alike(start + row, start + col) + inPlace
      best[row * width + col] = Math.max(paired(row, col), at(row + 1, col), at(row, col + 1))
    }
  let row = 0
  let col = 0
  while (row < rows && col < cols) {
    if (paired(row, col) >= at(row, col)) {
      pairs.set(start + row, start + col)
      row += 1
      col += 1
    } else if (at(row + 1, col) >= at(row, col + 1)) row += 1
    else col += 1
  }
  return pairs
}

function stavesAlike(a: readonly Cell[], b: readonly Cell[]): number {
  const length = Math.max(a.length, b.length)
  if (length === 0) return 1
  if (a.length === b.length && a.every(({ print }, at) => print === b[at]?.print)) return 1
  const left = new Map<string, number>()
  for (const { print } of a) left.set(print, (left.get(print) ?? 0) + 1)
  let shared = 0
  for (const { print } of b) {
    const count = left.get(print) ?? 0
    if (count > 0) {
      shared += 1
      left.set(print, count - 1)
    }
  }
  return Math.min(shared / length, 1 - 1 / (length + 1))
}

const rowsOf = ({ hands, ossia }: Grid): readonly (readonly Cell[])[] => [
  hands.rh,
  hands.lh,
  ossia.rh,
  ossia.lh,
]

const NOTES_WORTH = 2
const CHORDS_WORTH = 1

const barCount = (grid: Grid): number =>
  Math.max(0, ...[grid.chords, ...rowsOf(grid), ...grid.staves].map((row) => row.length))

interface Alignment {
  readonly staves: ReadonlyMap<number, number>
  readonly bars: ReadonlyMap<number, number>
}

function alignment(from: Grid, to: Grid): Alignment {
  const staves = aligned(from.staves.length, to.staves.length, (a, b) =>
    stavesAlike(from.staves[a] ?? [], to.staves[b] ?? []),
  )
  const toRows = rowsOf(to)
  const rows = [
    ...rowsOf(from).map((row, at) => [row, toRows[at] ?? [], NOTES_WORTH] as const),
    ...[...staves].map(
      ([a, b]) => [from.staves[a] ?? [], to.staves[b] ?? [], NOTES_WORTH] as const,
    ),
    [from.chords, to.chords, CHORDS_WORTH] as const,
  ]
  const bars = aligned(barCount(from), barCount(to), (a, b) => {
    let compared = 0
    let same = 0
    for (const [fromRow, toRow, worth] of rows) {
      const was = fromRow[a]?.print
      const now = toRow[b]?.print
      if (was === now && (was === undefined || was === SILENT)) continue
      compared += worth
      if (was === now) same += worth
    }
    return compared === 0 ? 1 : same / compared
  })
  return { staves, bars }
}

interface Slot {
  readonly was?: number
  readonly mine?: number
  readonly now?: number
}

function barsAlike(
  mine: Grid,
  now: Grid,
  staves: readonly Slot[],
): (mine: number, now: number) => boolean {
  const nowRows = rowsOf(now)
  const rows = [
    [mine.chords, now.chords] as const,
    ...rowsOf(mine).map((row, at) => [row, nowRows[at] ?? []] as const),
    ...staves.flatMap((slot) => {
      const [own, source] = [cellAt(mine.staves, slot.mine), cellAt(now.staves, slot.now)]
      return own && source ? [[own, source] as const] : []
    }),
  ]
  return (a, b) =>
    rows.every(([own, source]) => (own[a]?.print ?? SILENT) === (source[b]?.print ?? SILENT))
}

const turned = (pairs: ReadonlyMap<number, number>): ReadonlyMap<number, number> =>
  new Map([...pairs].map(([from, to]) => [to, from]))

function addedAlike(
  slots: readonly Slot[],
  from: number,
  isAlike: (now: number) => boolean,
): number | undefined {
  for (let at = from; at < slots.length; at += 1) {
    const { mine, was, now } = slots[at] ?? {}
    if (mine !== undefined || was !== undefined || now === undefined) return undefined
    if (isAlike(now)) return at
  }
  return undefined
}

function slotsOf(
  mine: number,
  now: number,
  toMine: ReadonlyMap<number, number>,
  toNow: ReadonlyMap<number, number>,
  isAlike: (mine: number, now: number) => boolean,
): readonly Slot[] {
  const wasOfNow = turned(toNow)
  const wasOfMine = turned(toMine)
  const slots = Array.from({ length: now }, (_, at): Slot | null => {
    const was = wasOfNow.get(at)
    if (was === undefined) return { now: at }
    const kept = toMine.get(was)
    return kept === undefined ? null : { was, mine: kept, now: at }
  }).filter((slot) => slot !== null)
  let place = 0
  for (let at = 0; at < mine; at += 1) {
    if (wasOfMine.has(at)) {
      const held = slots.findIndex((slot) => slot.mine === at)
      if (held >= 0) place = held + 1
    } else {
      const both = addedAlike(slots, place, (each) => isAlike(at, each))
      if (both === undefined) slots.splice(place, 0, { mine: at })
      else slots[both] = { ...slots[both], mine: at }
      place = (both ?? place) + 1
    }
  }
  return slots
}

const cellAt = <Each>(cells: readonly Each[], at: number | undefined): Each | undefined =>
  at === undefined ? undefined : cells[at]

const kept = <Value>(
  was: Value | undefined,
  mine: Value | undefined,
  now: Value | undefined,
): Value | undefined => (mine !== undefined && mine !== was ? mine : (now ?? mine))

interface Rows {
  readonly was: readonly Cell[]
  readonly mine: readonly Cell[]
  readonly now: readonly Cell[]
}

const samePrinted = (a: readonly Cell[], b: readonly Cell[]): boolean =>
  a.length === b.length && a.every(({ print }, at) => print === b[at]?.print)

function notesMerged(
  { was, mine, now }: Rows,
  bars: readonly Slot[],
  texts: Texts,
  silentAt: (bar: number, slot: Slot) => string = () => SILENT_BAR,
): string | undefined {
  if (mine.length === 0 && (was.length > 0 || now.length === 0)) return undefined
  if (now.length === 0 && samePrinted(was, mine)) return undefined
  return textOfBars(
    bars.map((slot, bar) => {
      const [before, own, source] = [
        cellAt(was, slot.was),
        cellAt(mine, slot.mine),
        cellAt(now, slot.now),
      ]
      const chosen = own && own.print !== before?.print ? own : (source ?? own)
      return texts.of(chosen) ?? texts.of(source) ?? silentAt(bar, slot)
    }),
  )
}

function linesMerged(
  was: readonly ChordCell[],
  mine: readonly ChordCell[],
  now: readonly ChordCell[],
  bars: readonly Slot[],
  texts: Texts,
): readonly string[] {
  if (mine.length === 0 && now.length === 0) return []
  const lines: string[][] = []
  for (const slot of bars) {
    const [before, own, source] = [
      cellAt(was, slot.was),
      cellAt(mine, slot.mine),
      cellAt(now, slot.now),
    ]
    const print = kept(before?.print, own?.print, source?.print)
    const text = (print === undefined ? undefined : texts.ofPrint(print)) || NO_CHORD
    const head = texts.ofPrint(kept(before?.head, own?.head, source?.head) ?? NO_HEAD)
    const starts = kept(before?.starts, own?.starts, source?.starts) === true
    const first = lines.length === 0
    const firstHead = first
      ? head || texts.ofPrint(now[0]?.head ?? NO_HEAD) || texts.ofPrint(mine[0]?.head ?? NO_HEAD)
      : head
    if (first || starts || head !== '') lines.push(firstHead === '' ? [text] : [firstHead, text])
    else lines.at(-1)?.push(text)
  }
  return lines.map((line) => line.join(' '))
}

function barBeatMoved(at: unknown, move: BarMove): unknown {
  if (!isRecord(at) || typeof at.bar !== 'number') return undefined
  const to = move.to(at.bar - 1)
  return to === undefined ? undefined : { ...at, bar: to + 1 }
}

function spansMoved(spans: unknown, move: BarMove): unknown {
  if (!Array.isArray(spans)) return spans
  return spans.flatMap((span: unknown) => {
    if (!isRecord(span)) return []
    const from = barBeatMoved(span.from, move)
    const to = barBeatMoved(span.to, move)
    return from && to ? [{ ...span, from, to }] : []
  })
}

const handSpansMoved = (hands: unknown, move: BarMove): unknown =>
  isRecord(hands)
    ? Object.fromEntries(
        Object.entries(hands).map(([hand, spans]) => [hand, spansMoved(spans, move)]),
      )
    : hands

const isRun = (value: unknown): value is BarRun =>
  isRecord(value) && isCount(value.first) && isCount(value.last)

const extraMoved = (extra: unknown, move: BarMove): unknown =>
  isRecord(extra)
    ? {
        ...extra,
        bars: listOf(extra.bars)
          .filter(isRun)
          .flatMap((run) => runsHeld(run, move.held)),
      }
    : extra

interface FlowMove extends BarMove {
  readonly staffTo: (staff: number) => number | undefined
}

function staffMoved(on: unknown, { staffTo }: FlowMove): unknown {
  return typeof on === 'number' ? staffTo(on) : on
}

const wordsMoved = (words: unknown, move: FlowMove): unknown =>
  Array.isArray(words)
    ? words.flatMap((line: unknown) => {
        if (!isRecord(line)) return []
        const on = staffMoved(line.on, move)
        return on === undefined ? [] : [{ ...line, on }]
      })
    : words

type FieldMoves = Readonly<Record<string, (value: unknown, move: FlowMove) => unknown>>

const STAFF_MOVES: FieldMoves = { spans: spansMoved, extra: extraMoved }
const FLOW_MOVES: FieldMoves = {
  handSpans: handSpansMoved,
  ossiaSpans: handSpansMoved,
  pedal: pedalMoved,
  words: wordsMoved,
}
const SONG_MOVES: FieldMoves = { lyricsOn: staffMoved, pianoAt: staffMoved }

const fieldsMoved = (fields: Body, moves: FieldMoves, move: FlowMove): Body =>
  Object.fromEntries(
    Object.entries(fields).map(([field, value]) => [
      field,
      moves[field] ? moves[field](value, move) : value,
    ]),
  )

const changesMoved = <Changes extends FieldChanges>(
  changes: Changes,
  moves: FieldMoves,
  move: FlowMove,
): Changes => (changes.set ? { ...changes, set: fieldsMoved(changes.set, moves, move) } : changes)

function sectionsOf(chords: readonly ChordCell[]): number[] {
  let section = 0
  return chords.map(({ head }, bar) => {
    if (bar > 0 && head !== NO_HEAD) section += 1
    return section
  })
}

function ticksOf({ key, meter, tempo, pattern, lines }: Body): readonly Tick[] {
  const read = musicOfSaved({
    flows: [{ id: FIRST_FLOW, music: { key, meter, tempo, pattern, lines } }],
  })
  return read ? barTicksOf({ id: 'version', kind: 'song', title: '', ...read }) : []
}

interface MergedFlow {
  readonly music: Body
  readonly mine: FlowMove
  readonly now: FlowMove
}

function flowMerged(changes: FlowChanges, before: FlowPrints, now: Body): MergedFlow {
  const texts = new Texts()
  texts.write(SILENT_BAR)
  const source = sideOfMusic(now, texts)
  const lines = linesOfPrints(before.lines, linesOf(now.lines), texts)
  const was = sideOfPrints(before, lines ?? source.lines)
  const mine = sideWith(was, lines ? changes : { ...changes, lines: undefined }, texts)
  const [toMine, toNow] = [alignment(was.grid, mine.grid), alignment(was.grid, source.grid)]
  const staffSlots = slotsOf(
    mine.grid.staves.length,
    source.grid.staves.length,
    toMine.staves,
    toNow.staves,
    (a, b) => samePrinted(mine.grid.staves[a] ?? [], source.grid.staves[b] ?? []),
  )
  const bars = slotsOf(
    barCount(mine.grid),
    barCount(source.grid),
    toMine.bars,
    toNow.bars,
    barsAlike(mine.grid, source.grid, staffSlots),
  )
  const merged = linesMerged(was.grid.chords, mine.grid.chords, source.grid.chords, bars, texts)
  const after = {
    ticks: ticksOf({ ...fieldsWith(now, WHOLE_FLOW_FIELDS, changes), lines: merged }),
    sections: sectionsOf(sideOfMusic({ lines: merged }, texts).grid.chords),
  }
  const moveOf = (side: 'mine' | 'now', { grid }: Side): FlowMove => {
    const staves = new Map(staffSlots.map((slot, at) => [slot[side], at]))
    return {
      ...barMove(
        bars.map((slot) => slot[side]),
        sectionsOf(grid.chords),
        after,
      ),
      staffTo: (staff) => staves.get(staff),
    }
  }
  const fromMine = moveOf('mine', mine)
  const fromNow = moveOf('now', source)

  const handsMerged = (field: 'hands' | 'ossia'): Body | undefined => {
    const of = (hand: Hand) =>
      notesMerged(
        {
          was: was.grid[field][hand],
          mine: mine.grid[field][hand],
          now: source.grid[field][hand],
        },
        bars,
        texts,
      )
    const [rh, lh] = [of('rh'), of('lh')]
    return rh === undefined && lh === undefined
      ? undefined
      : { ...(rh === undefined ? {} : { rh }), ...(lh === undefined ? {} : { lh }) }
  }

  const staves = staffSlots.map((slot) => {
    const silentAt = (bar: number, { mine: own, now: source }: Slot): string => {
      const known =
        (slot.mine !== undefined && own !== undefined) ||
        (slot.now !== undefined && source !== undefined)
      const ticks = after.ticks[bar]
      return known || ticks === undefined ? '' : `r/${beatsText(ticks)}`
    }
    const change = slot.mine === undefined ? undefined : changes.staves?.at?.[slot.mine]
    const fields = recordOf(cellAt(listOf(now.staves), slot.now))
    return {
      ...fieldsWith(
        fieldsMoved(fields, STAFF_MOVES, fromNow),
        STAFF_FIELDS,
        change && changesMoved(change, STAFF_MOVES, fromMine),
      ),
      notes:
        notesMerged(
          {
            was: cellAt(was.grid.staves, slot.was) ?? [],
            mine: cellAt(mine.grid.staves, slot.mine) ?? [],
            now: cellAt(source.grid.staves, slot.now) ?? [],
          },
          bars,
          texts,
          silentAt,
        )?.replace(HELD_TO_THE_END, '') ?? '',
    }
  })
  const [hands, ossia] = [handsMerged('hands'), handsMerged('ossia')]
  const music = {
    ...fieldsWith(
      fieldsMoved(now, FLOW_MOVES, fromNow),
      WHOLE_FLOW_FIELDS,
      changesMoved(changes, FLOW_MOVES, fromMine),
    ),
    lines: merged,
    ...(staves.length > 0 ? { staves } : {}),
    ...(hands ? { hands } : {}),
    ...(ossia ? { ossia } : {}),
  }
  return { music, mine: fromMine, now: fromNow }
}

const isInPlace = ({ held }: BarMove): boolean => held.every(([bar], at) => bar === at)

const hasDivisi = (players: readonly Player[]): boolean =>
  players.some(({ instruments }) => instruments.some(({ divisi }) => divisi !== undefined))

type MovesByFlow = readonly (readonly [FlowId, FlowMove])[]

const placeIn = (to: number | undefined): readonly number[] => (to === undefined ? [] : [to])

const layoutsFollowing = (layouts: SongLayouts, move: BarMove): SongLayouts =>
  layoutsResectioned(
    layoutsRetimed(layoutsRebarred(layouts, move.held), (tick) => placeIn(move.tickTo(tick))),
    (section) => placeIn(move.sectionTo(section)),
  )

function songRestaffed(song: Body, [first]: MovesByFlow): Body {
  return first ? fieldsMoved(song, SONG_MOVES, first[1]) : song
}

function songMoved(whole: Body, flows: MovesByFlow): Body {
  const song = songRestaffed(whole, flows)
  const moved = flows.filter(([, move]) => !isInPlace(move))
  if (moved.length === 0) return song
  const layouts = savedSongLayouts(song.layouts)
  const players = savedPlayers(song.players)
  const placed = moved.reduce<PlacedSong>(
    (was, [id, move]) => {
      const shown = placesShown(was, FIRST_FLOW, id)
      const rebarred = {
        ...(shown.layouts ? { layouts: layoutsFollowing(shown.layouts, move) } : {}),
        ...(shown.players ? { players: playersRebarred(shown.players, move.held) } : {}),
      }
      return placesShown(rebarred, id, FIRST_FLOW)
    },
    { ...(layouts ? { layouts } : {}), ...(players && hasDivisi(players) ? { players } : {}) },
  )
  return {
    ...song,
    ...placed,
  }
}

function castsMerged(
  changes: MusicChanges,
  before: MusicPrints,
  now: readonly FlowCast[],
): readonly FlowCast[] {
  if (!changes.movements) return now
  const casts = changes.movements.filter(
    ({ id }) => now.some((cast) => cast.id === id) || isWholeFlow(changes.flows?.[id]),
  )
  now.forEach((cast, at) => {
    if (Object.hasOwn(before, cast.id) || casts.some(({ id }) => id === cast.id)) return
    const ahead = new Set(now.slice(0, at).map(({ id }) => id))
    casts.splice(casts.findLastIndex(({ id }) => ahead.has(id)) + 1, 0, cast)
  })
  return casts
}

export function changesRenumbered(
  changes: MusicChanges,
  before: MusicPrints,
  after: unknown,
): MusicChanges {
  const source = recordOf(after)
  const now = flowsOf(source)
  const casts = castsMerged(
    changes,
    before,
    now.map(({ cast }) => cast),
  )
  const flows = casts.map((cast) => {
    const { id } = cast
    const music = now.find((each) => each.cast.id === id)?.music
    const change = changes.flows?.[id]
    const was = Object.hasOwn(before, id) ? before[id] : undefined
    if (!music || !was) return { cast, music: flowWith(music ?? {}, change) }
    const merged = flowMerged(change ?? {}, was, music)
    return change ? { cast, ...merged } : { cast, ...merged, music }
  })
  const movesOfFlows = (side: 'mine' | 'now'): MovesByFlow =>
    flows.flatMap((flow) => ('mine' in flow ? [[flow.cast.id, flow[side]] as const] : []))
  return changesBetween(source, {
    ...fieldsWith(
      songMoved(source, movesOfFlows('now')),
      SONG_FIELDS,
      changes.set ? { ...changes, set: songMoved(changes.set, movesOfFlows('mine')) } : changes,
    ),
    flows: flows.map(({ cast, music }) => ({ ...cast, music })),
  })
}
