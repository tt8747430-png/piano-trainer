import { clefsInForce, partitionPoint, type Clef, type PartPlace, type Tick } from '@piano/music'
import {
  type ChangeLabelKind,
  type DividedStaff,
  type DivisiWords,
  type InstrumentSwitch,
  type SingleStaff,
  type SwitchingPlayer,
  type TimedMusic,
  staffPlace,
} from './types'

export interface ChangeLabel {
  readonly bar: number
  readonly place: number
  readonly tick: Tick
  readonly text: string
  readonly kind: ChangeLabelKind
}

interface Switched {
  readonly music: TimedMusic
  readonly absorbed: ReadonlySet<number>
  readonly apart: ReadonlyMap<number, ReadonlySet<number>>
  readonly labels: readonly ChangeLabel[]
  readonly transpositions: ReadonlyMap<number, readonly number[]>
  readonly switches: ReadonlyMap<number, readonly InstrumentSwitch[]>
}

interface Placed extends PartPlace {
  readonly startTick: Tick
}

const onStaff = (part: PartPlace): number | undefined =>
  part.hand === 'staff' ? (part.staff ?? 0) : undefined

export const barAt = (bars: readonly { readonly startTick: Tick }[], tick: Tick): number =>
  Math.max(0, partitionPoint(bars, (bar) => bar.startTick <= tick) - 1)

function switchable(music: TimedMusic, player: SwitchingPlayer): boolean {
  const single = music.staves ?? []
  const [first, ...others] = player.instruments
  if (!first || others.length === 0) return false
  const rows = first.staves.length
  if (rows === 0) return false
  return player.instruments.every(
    (instrument) =>
      instrument.staves.length === rows &&
      instrument.staves.every((staff) => single[staffPlace(staff)] !== undefined),
  )
}

interface Played {
  readonly instrument: number
  readonly from: Tick
  readonly to: Tick
  readonly bars: { readonly first: number; readonly last: number }
}

interface Change {
  readonly bar: number
  readonly tick: Tick
  readonly inBar: boolean
  readonly from: number
  readonly to: number
  readonly lastBefore: Tick | null
}

interface Turns {
  readonly inForce: readonly number[]
  readonly changes: readonly Change[]
  readonly together: ReadonlySet<number>
}

function playedBy(
  music: TimedMusic,
  instrumentAt: ReadonlyMap<number, number>,
): { readonly notes: readonly Played[]; readonly rests: readonly Played[] } {
  const own = <P extends Placed & { readonly durationTicks: Tick }>(parts: readonly P[]) =>
    parts
      .flatMap((part): Played[] => {
        const instrument = instrumentAt.get(onStaff(part) ?? -1)
        if (instrument === undefined) return []
        const from = part.startTick
        const to = from + part.durationTicks
        const first = barAt(music.bars, from)
        return [
          {
            instrument,
            from,
            to,
            bars: { first, last: Math.max(first, barAt(music.bars, to - 1)) },
          },
        ]
      })
      .sort((a, b) => a.from - b.from)
  return {
    notes: own(music.notes.filter((n) => n.marks?.cue !== true)),
    rests: own(music.rests ?? []),
  }
}

function barsTogether(notes: readonly Played[]): ReadonlySet<number> {
  const together = new Set<number>()
  const add = ({ first, last }: Played['bars']) => {
    for (let bar = first; bar <= last; bar += 1) together.add(bar)
  }
  const latest = new Map<number, Played>()
  for (const n of notes) {
    for (const [instrument, held] of latest)
      if (instrument !== n.instrument && held.to > n.from) {
        add(n.bars)
        add(held.bars)
      }
    const held = latest.get(n.instrument)
    if (!held || n.to > held.to) latest.set(n.instrument, n)
  }
  const long = notes.filter(({ bars }) => bars.last > bars.first)
  let size = -1
  while (size !== together.size) {
    size = together.size
    for (const { bars } of long)
      for (let bar = bars.first; bar <= bars.last; bar += 1)
        if (together.has(bar)) {
          add(bars)
          break
        }
  }
  return together
}

function turnsOf(music: TimedMusic, instrumentAt: ReadonlyMap<number, number>): Turns {
  const { notes, rests } = playedBy(music, instrumentAt)
  const together = barsTogether(notes)
  const notesIn = new Map<number, Played[]>()
  const sounding = new Set<number>()
  for (const n of notes) {
    const beside = notesIn.get(n.bars.first)
    if (beside) beside.push(n)
    else notesIn.set(n.bars.first, [n])
    for (let bar = n.bars.first; bar <= n.bars.last; bar += 1) sounding.add(bar)
  }
  const restsIn = new Map(
    rests
      .toReversed()
      .flatMap((rest) => (sounding.has(rest.bars.first) ? [] : [[rest.bars.first, rest]])),
  )
  const inForce: number[] = []
  const changes: Change[] = []
  let now = notes[0]?.instrument ?? 0
  const [firstRest] = rests
  if (firstRest && !(notes[0] && notes[0].bars.first <= firstRest.bars.first))
    now = firstRest.instrument
  let last: Played | null = null
  let end: Tick = -Infinity
  const change = (bar: number, tick: Tick, to: number, inBar: boolean) => {
    if (to !== now)
      changes.push({ bar, tick, inBar, from: now, to, lastBefore: last?.from ?? null })
    now = to
  }
  const playOn = (n: Played) => {
    last = n
    end = Math.max(end, n.to)
  }
  let sharing: number | null = null
  music.bars.forEach(({ startTick }, bar) => {
    const here = notesIn.get(bar) ?? []
    if (together.has(bar)) {
      if (!together.has(bar - 1)) sharing = null
      if (sharing === null) {
        const group: Played[] = []
        for (let at = bar; together.has(at); at += 1) group.push(...(notesIn.get(at) ?? []))
        const home = Math.min(...group.map(({ instrument }) => instrument))
        const first = group.find(({ instrument }) => instrument === home)?.from ?? startTick
        change(barAt(music.bars, first), first, home, false)
        sharing = home
      }
      inForce.push(now)
      for (const n of here) if (n.instrument === sharing) playOn(n)
      return
    }
    const opening = here[0]
    const resting = restsIn.get(bar)
    if (opening && end <= startTick) change(bar, opening.from, opening.instrument, false)
    else if (!opening && resting) change(bar, startTick, resting.instrument, false)
    inForce.push(now)
    for (const n of here) {
      change(bar, n.from, n.instrument, true)
      playOn(n)
    }
  })
  return { inForce, changes, together }
}

const instrumentsByPlace = (player: SwitchingPlayer): ReadonlyMap<number, number> =>
  new Map(
    player.instruments.flatMap(({ staves }, instrument) =>
      staves.map((staff) => [staffPlace(staff), instrument] as const),
    ),
  )

function homeClefs(
  music: TimedMusic,
  homes: readonly SingleStaff[],
  clefAt: (row: number, instrument: number, bar: number) => Clef,
  inForce: readonly number[],
): Pick<TimedMusic, 'bars' | 'staves'> {
  const places = homes.map(staffPlace)
  const wanted = homes.map((_, row) =>
    inForce.map((instrument, bar) => clefAt(row, instrument, bar)),
  )
  const bars = music.bars.map((bar, at) => {
    const kept: Record<string, Clef> = {}
    for (const [key, clef] of Object.entries(bar.clefs ?? {}))
      if (clef !== undefined && !places.includes(Number(key))) kept[key] = clef
    places.forEach((place, row) => {
      const clef = wanted[row]?.[at]
      if (at > 0 && clef !== undefined && clef !== wanted[row]?.[at - 1]) kept[place] = clef
    })
    const { clefs: _was, ...rest } = bar
    return Object.keys(kept).length > 0 ? { ...rest, clefs: kept } : rest
  })
  const staves = (music.staves ?? []).map((staff, place) => {
    const clef = wanted[places.indexOf(place)]?.[0]
    return clef === undefined ? staff : { ...staff, clef }
  })
  return { bars, staves }
}

export function instrumentsPlaying(
  music: TimedMusic,
  player: SwitchingPlayer,
): readonly number[] | null {
  if (!switchable(music, player)) return null
  const { inForce, changes, together } = turnsOf(music, instrumentsByPlace(player))
  return together.size > 0 || changes.some(({ inBar }) => inBar) ? null : inForce
}

function switchOne(music: TimedMusic, player: SwitchingPlayer): Switched | null {
  const [home] = player.instruments
  if (!home || !switchable(music, player)) return null
  const single = music.staves ?? []
  const instrumentAt = instrumentsByPlace(player)
  const { inForce, changes, together } = turnsOf(music, instrumentAt)
  const homes = home.staves
  const staffIn = (row: number, instrument: number) =>
    staffPlace(player.instruments[instrument]?.staves[row] ?? homes[row] ?? 'staff0')
  const transpositionOf = (row: number, instrument: number) =>
    single[staffIn(row, instrument)]?.transposition ?? 0
  const clefs = clefsInForce(music.bars)
  const clefAt = (row: number, instrument: number, bar: number): Clef => {
    const place = staffIn(row, instrument)
    return clefs[bar]?.[place] ?? single[place]?.clef ?? 'treble'
  }
  const rowAt = new Map(
    player.instruments.flatMap(({ staves }) =>
      staves.map((staff, row) => [staffPlace(staff), row] as const),
    ),
  )
  const apartAt = (place: number, tick: Tick) => {
    const bar = barAt(music.bars, tick)
    return together.has(bar) && instrumentAt.get(place) !== inForce[bar]
  }
  const moved = <P extends PartPlace>(part: P, tick: Tick): P => {
    const place = onStaff(part)
    const row = place === undefined ? undefined : rowAt.get(place)
    if (place === undefined || row === undefined || apartAt(place, tick)) return part
    return { ...part, staff: staffIn(row, 0) }
  }
  const starting = <P extends Placed>(part: P): P => moved(part, part.startTick)
  const spanning = <P extends PartPlace & { readonly from: Tick }>(part: P): P =>
    moved(part, part.from)
  const inBar = new Map<number, readonly Change[]>()
  for (const change of changes)
    if (change.inBar) inBar.set(change.bar, [...(inBar.get(change.bar) ?? []), change])
  const playingAt = (tick: Tick): number | undefined => {
    const bar = barAt(music.bars, tick)
    return inBar.get(bar)?.findLast((change) => change.tick <= tick)?.to ?? inForce[bar]
  }
  const isHeard = (rest: Placed) => {
    const place = onStaff(rest)
    const instrument = place === undefined ? undefined : instrumentAt.get(place)
    return (
      place === undefined ||
      instrument === undefined ||
      apartAt(place, rest.startTick) ||
      instrument === playingAt(rest.startTick)
    )
  }
  const topPlace = staffIn(0, 0)
  const labels = changes.flatMap(({ bar, tick, to, lastBefore }): ChangeLabel[] => {
    const now = player.instruments[to]
    if (!now) return []
    const named = { bar, place: topPlace, tick, text: now.name, kind: 'instrument' as const }
    if (lastBefore === null) return [named]
    return [
      named,
      {
        bar: barAt(music.bars, lastBefore),
        place: topPlace,
        tick: lastBefore,
        text: now.warning,
        kind: 'warning',
      },
    ]
  })
  const switches = new Map(
    [...inBar].map(([bar, own]) => [
      bar,
      own.flatMap(({ tick, to }) =>
        homes.map((staff, row) => ({
          staff,
          tick,
          clef: clefAt(row, to, bar),
          transposition: transpositionOf(row, to),
        })),
      ),
    ]),
  )
  const apart = new Map<number, Set<number>>()
  for (const n of music.notes) {
    const place = onStaff(n)
    if (place === undefined || !instrumentAt.has(place) || !apartAt(place, n.startTick)) continue
    const last = barAt(music.bars, n.startTick + n.durationTicks - 1)
    for (const row of player.instruments[instrumentAt.get(place) ?? 0]?.staves ?? []) {
      const bars = apart.get(staffPlace(row)) ?? new Set()
      apart.set(staffPlace(row), bars)
      for (let bar = barAt(music.bars, n.startTick); bar <= last; bar += 1) bars.add(bar)
    }
  }
  return {
    music: {
      ...music,
      ...homeClefs(music, homes, clefAt, inForce),
      notes: music.notes.map(starting),
      ...(music.spans ? { spans: music.spans.map(spanning) } : {}),
      ...(music.suspensionsHeld ? { suspensionsHeld: music.suspensionsHeld.map(spanning) } : {}),
      ...(music.rests ? { rests: music.rests.filter(isHeard).map(starting) } : {}),
    },
    absorbed: new Set(
      [...instrumentAt].flatMap(([place, instrument]) =>
        instrument > 0 && !apart.has(place) ? [place] : [],
      ),
    ),
    apart,
    labels,
    transpositions: new Map(
      homes.flatMap((staff, row) => {
        const own = inForce.map((instrument) => transpositionOf(row, instrument))
        const changed =
          own.some((shift) => shift !== transpositionOf(row, 0)) ||
          [...switches.values()]
            .flat()
            .some((each) => each.staff === staff && each.transposition !== transpositionOf(row, 0))
        return changed ? [[staffPlace(staff), own] as const] : []
      }),
    ),
    switches,
  }
}

export function switchedMusic(music: TimedMusic, players: readonly SwitchingPlayer[]): Switched {
  const unswitched: Switched = {
    music,
    absorbed: new Set(),
    apart: new Map(),
    labels: [],
    transpositions: new Map(),
    switches: new Map(),
  }
  return players.reduce<Switched>((before, player) => {
    const own = switchOne(before.music, player)
    if (!own) return before
    const switches = new Map(before.switches)
    for (const [bar, each] of own.switches)
      switches.set(bar, [...(switches.get(bar) ?? []), ...each])
    return {
      music: own.music,
      absorbed: new Set([...before.absorbed, ...own.absorbed]),
      apart: new Map([...before.apart, ...own.apart]),
      labels: [...before.labels, ...own.labels],
      transpositions: new Map([...before.transpositions, ...own.transpositions]),
      switches,
    }
  }, unswitched)
}

interface Divided {
  readonly blank: ReadonlyMap<number, readonly SingleStaff[]>
  readonly labels: readonly ChangeLabel[]
  readonly any: boolean
}

export function dividedStaves(
  music: TimedMusic,
  divided: readonly DividedStaff[],
  words: DivisiWords | undefined,
): Divided {
  const blank = new Map<number, SingleStaff[]>()
  const labels: ChangeLabel[] = []
  let any = false
  for (const staff of divided) {
    let parts = 1
    music.bars.forEach((bar, at) => {
      const change = staff.changes.find((each) => each.bar === at + 1)
      if (change && change.parts !== parts) {
        const kind = change.parts > 1 ? 'divisi' : 'unison'
        if (words)
          labels.push({
            bar: at,
            place: staffPlace(staff.staff),
            tick: bar.startTick,
            text: kind === 'divisi' ? words.divisi : words.unison,
            kind,
          })
        parts = change.parts
      }
      if (parts > 1) any = true
      const hidden = staff.staves.filter((_, division) => division + 2 > parts)
      if (hidden.length > 0) blank.set(at, [...(blank.get(at) ?? []), ...hidden])
    })
  }
  return { blank, labels, any }
}
