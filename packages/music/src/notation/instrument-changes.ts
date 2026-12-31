import { clefsInForce, type Clef, type PartPlace, type Tick } from '@piano/music'
import type {
  ChangeLabelKind,
  DividedStaff,
  DivisiWords,
  SingleStaff,
  SwitchingPlayer,
  TimedMusic,
} from './types'
import { staffPlace } from './types'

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
  readonly labels: readonly ChangeLabel[]
  readonly transpositions: ReadonlyMap<number, readonly number[]>
}

interface Placed {
  readonly startTick: Tick
  readonly hand: PartPlace['hand']
  readonly staff?: number
}

const onStaff = (part: Pick<Placed, 'hand' | 'staff'>): number | undefined =>
  part.hand === 'staff' ? (part.staff ?? 0) : undefined

function barOf(music: TimedMusic, tick: Tick): number {
  let found = 0
  music.bars.forEach((bar, at) => {
    if (bar.startTick <= tick) found = at
  })
  return found
}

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

function soundingIn(music: TimedMusic, player: SwitchingPlayer): (readonly number[])[] | null {
  const places = player.instruments.map((instrument) => new Set(instrument.staves.map(staffPlace)))
  const parts: readonly Placed[] = [...music.notes, ...(music.rests ?? [])]
  const sounding = music.bars.map(() => new Set<number>())
  for (const part of parts) {
    const place = onStaff(part)
    if (place === undefined) continue
    const at = places.findIndex((set) => set.has(place))
    if (at >= 0) sounding[barOf(music, part.startTick)]?.add(at)
  }
  if (sounding.some((set) => set.size > 1)) return null
  return sounding.map((set) => [...set])
}

function sourcesOf(sounding: readonly (readonly number[])[]): number[] {
  const opening = sounding.find((set) => set.length > 0)?.[0] ?? 0
  let now = opening
  return sounding.map((set) => {
    const [only] = set
    if (only !== undefined) now = only
    return now
  })
}

function firstTick(music: TimedMusic, places: ReadonlySet<number>, bar: number): Tick {
  const start = music.bars[bar]?.startTick ?? 0
  const ticks = music.notes
    .filter((n) => {
      const place = onStaff(n)
      return place !== undefined && places.has(place) && barOf(music, n.startTick) === bar
    })
    .map((n) => n.startTick)
  return ticks.length > 0 ? Math.min(...ticks) : start
}

function lastTick(music: TimedMusic, places: ReadonlySet<number>, before: Tick): Tick | null {
  const ticks = music.notes
    .filter((n) => {
      const place = onStaff(n)
      return place !== undefined && places.has(place) && n.startTick < before
    })
    .map((n) => n.startTick)
  return ticks.length > 0 ? Math.max(...ticks) : null
}

function homeClefs(
  music: TimedMusic,
  player: SwitchingPlayer,
  sources: readonly number[],
): Pick<TimedMusic, 'bars' | 'staves'> {
  const single = music.staves ?? []
  const inForce = clefsInForce(music.bars)
  const [home] = player.instruments
  const homes = new Set((home?.staves ?? []).map(staffPlace))
  const wanted = (home?.staves ?? []).map((staff, row) =>
    sources.map((source, bar): Clef => {
      const from = player.instruments[source]?.staves[row] ?? staff
      const place = staffPlace(from)
      return inForce[bar]?.[place] ?? single[place]?.clef ?? 'treble'
    }),
  )
  const bars = music.bars.map((bar, at) => {
    const kept: Record<string, Clef> = {}
    for (const [key, clef] of Object.entries(bar.clefs ?? {}))
      if (clef !== undefined && !homes.has(Number(key))) kept[key] = clef
    for (const [row, staff] of (home?.staves ?? []).entries()) {
      const clef = wanted[row]?.[at]
      if (at > 0 && clef !== undefined && clef !== wanted[row]?.[at - 1])
        kept[staffPlace(staff)] = clef
    }
    const { clefs: _was, ...rest } = bar
    return Object.keys(kept).length > 0 ? { ...rest, clefs: kept } : rest
  })
  const staves = single.map((staff, place) => {
    const row = (home?.staves ?? []).findIndex((each) => staffPlace(each) === place)
    const clef = row >= 0 ? wanted[row]?.[0] : undefined
    return clef === undefined ? staff : { ...staff, clef }
  })
  return { bars, staves }
}

function homeTranspositions(
  music: TimedMusic,
  player: SwitchingPlayer,
  sources: readonly number[],
): (readonly [number, readonly number[]])[] {
  const of = (staff: SingleStaff) => music.staves?.[staffPlace(staff)]?.transposition ?? 0
  const [home] = player.instruments
  return (home?.staves ?? []).flatMap((staff, row) => {
    const inForce = sources.map((source) => of(player.instruments[source]?.staves[row] ?? staff))
    return inForce.some((shift) => shift !== of(staff)) ? [[staffPlace(staff), inForce]] : []
  })
}

export function instrumentsPlaying(
  music: TimedMusic,
  player: SwitchingPlayer,
): readonly number[] | null {
  if (!switchable(music, player)) return null
  const sounding = soundingIn(music, player)
  return sounding && sourcesOf(sounding)
}

function switchOne(
  music: TimedMusic,
  player: SwitchingPlayer,
): (Omit<Switched, 'absorbed'> & { readonly absorbed: readonly number[] }) | null {
  const sources = instrumentsPlaying(music, player)
  if (!sources) return null
  const [home] = player.instruments
  if (!home) return null
  const into = new Map<number, number>()
  player.instruments.forEach((instrument, at) => {
    if (at > 0)
      instrument.staves.forEach((staff, row) => {
        const target = home.staves[row]
        if (target) into.set(staffPlace(staff), staffPlace(target))
      })
  })
  const moved = <P extends PartPlace>(part: P): P => {
    const place = onStaff(part)
    const to = place === undefined ? undefined : into.get(place)
    return to === undefined ? part : { ...part, staff: to }
  }
  const topPlace = staffPlace(home.staves[0] ?? 'staff0')
  const labels: ChangeLabel[] = []
  sources.forEach((source, bar) => {
    const before = sources[bar - 1]
    if (bar === 0 || before === undefined || before === source) return
    const now = player.instruments[source]
    const was = player.instruments[before]
    if (!now || !was) return
    const tick = firstTick(music, new Set(now.staves.map(staffPlace)), bar)
    labels.push({ bar, place: topPlace, tick, text: now.name, kind: 'instrument' })
    const last = lastTick(music, new Set(was.staves.map(staffPlace)), tick)
    if (last !== null)
      labels.push({
        bar: barOf(music, last),
        place: topPlace,
        tick: last,
        text: now.warning,
        kind: 'warning',
      })
  })
  const clefs = homeClefs(music, player, sources)
  return {
    music: {
      ...music,
      ...clefs,
      notes: music.notes.map(moved),
      ...(music.spans ? { spans: music.spans.map(moved) } : {}),
      ...(music.suspensionsHeld ? { suspensionsHeld: music.suspensionsHeld.map(moved) } : {}),
      ...(music.rests ? { rests: music.rests.map(moved) } : {}),
    },
    absorbed: [...into.keys()],
    labels,
    transpositions: new Map(homeTranspositions(music, player, sources)),
  }
}

export function switchedMusic(music: TimedMusic, players: readonly SwitchingPlayer[]): Switched {
  let now = music
  const absorbed = new Set<number>()
  const labels: ChangeLabel[] = []
  const transpositions = new Map<number, readonly number[]>()
  for (const player of players) {
    const done = switchOne(now, player)
    if (!done) continue
    now = done.music
    for (const place of done.absorbed) absorbed.add(place)
    labels.push(...done.labels)
    for (const [place, inForce] of done.transpositions) transpositions.set(place, inForce)
  }
  return { music: now, absorbed, labels, transpositions }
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
