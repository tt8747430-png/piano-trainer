import { isSingleStaff, singleStaff, staffPlace } from '@piano/music/notation'
import {
  flowMusicOf,
  flowOf,
  flowTitle,
  MOST_FLOWS,
  musicOfFlows,
  songFlows,
  songMusicOf,
  withMovementPlaces,
} from './flows'
import type { PlacedSong } from './movement-places'
import type { PieceMusic } from './music'
import type { LayoutFormat } from './piece-layout'
import { playersOf } from './players'
import { placesRestaffed } from './restaff'
import {
  lyricsStaff,
  ownStaves,
  ownStavesOf,
  type Flow,
  type FlowMusic,
  type PieceStaff,
  type Player,
  type Words,
} from './types'

const shapeOf = (player: Player): string =>
  player.instruments
    .map(({ instrument, staves }) => `${instrument}:${ownStaves(staves).map(isSingleStaff).join()}`)
    .join('|')

const nameOf = (player: Player): string => JSON.stringify(player.name ?? '').toLowerCase()

const divisionsOf = (player: Player) =>
  player.instruments.flatMap(({ divisi }) => divisi?.staves ?? [])

type Matches = ReadonlyMap<Player, Player>

function matched(cast: readonly Player[], own: readonly Player[]): Matches | null {
  const matches = new Map<Player, Player>()
  const free = (player: Player) => !matches.has(player)
  for (const like of [
    (a: Player, b: Player) => shapeOf(a) === shapeOf(b) && nameOf(a) === nameOf(b),
    (a: Player, b: Player) => shapeOf(a) === shapeOf(b),
  ])
    for (const player of own) {
      if ([...matches.values()].includes(player)) continue
      const seat = cast.find((each) => free(each) && like(each, player))
      if (seat) matches.set(seat, player)
    }
  return matches.size === own.length ? matches : null
}

const silent = ({ notes: _notes, spans: _spans, extra, ...staff }: PieceStaff): PieceStaff => ({
  ...staff,
  ...(extra ? { extra: { ...extra, bars: [] } } : {}),
  notes: '',
})

const extraPlaceLike = (staves: PieceMusic['staves'], { extra }: PieceStaff): number =>
  staves?.findIndex(
    (each) => each.extra?.hand === extra?.hand && each.extra?.side === extra?.side,
  ) ?? -1

function withEveryExtra(whole: PieceMusic, movements: readonly PieceMusic[]): PieceMusic {
  const staves = movements
    .flatMap((music) => music.staves ?? [])
    .filter((staff) => staff.extra)
    .reduce(
      (all, staff) => (extraPlaceLike(all, staff) < 0 ? [...all, silent(staff)] : all),
      whole.staves ?? [],
    )
  return staves.length > 0 ? { ...whole, staves } : whole
}

function placesSeated(music: PieceMusic, whole: PieceMusic, matches: Matches): readonly number[] {
  const from = new Map(
    [...matches].flatMap(([seat, player]) =>
      [ownStavesOf, divisionsOf].flatMap((stavesOf) => {
        const own = stavesOf(player)
        return stavesOf(seat).map((staff, at) => [staff, own[at]] as const)
      }),
    ),
  )
  return (whole.staves ?? []).map((staff, place) => {
    if (staff.extra) return extraPlaceLike(music.staves, staff)
    const own = from.get(singleStaff(place))
    return own && isSingleStaff(own) ? staffPlace(own) : -1
  })
}

function seatedPlaces(
  { layouts }: PieceMusic,
  matches: Matches,
  seated: readonly number[],
): PlacedSong {
  const moved = (format: LayoutFormat) =>
    placesRestaffed(format, (place) => {
      const to = seated.indexOf(place)
      return to < 0 ? null : to
    })
  return {
    layouts: {
      ...(layouts?.score ? { score: moved(layouts.score) } : {}),
      parts: Object.fromEntries(
        [...matches].flatMap(([seat, player]) => {
          const part = layouts?.parts?.[player.id]
          return part ? [[seat.id, moved(part)] as const] : []
        }),
      ),
    },
    players: [...matches].map(([seat, player]) => ({ ...player, id: seat.id })),
  }
}

function seatedMusic(music: PieceMusic, whole: PieceMusic, seated: readonly number[]): FlowMusic {
  const flow = flowMusicOf(music)
  if (!whole.staves) return flow
  const staves = whole.staves.map(
    (staff, place) => music.staves?.[seated[place] ?? -1] ?? silent(staff),
  )
  const { lyrics, words: lines = [], ...silentFlow } = flow
  const placed = [...(lyrics ? [{ on: lyricsStaff(music), verses: lyrics }] : []), ...lines].map(
    (line): Words =>
      typeof line.on === 'number' ? { ...line, on: seated.indexOf(line.on) } : line,
  )
  const sungOn = lyricsStaff(whole)
  const tune = placed.find((line) => line.on === sungOn && line.voice === undefined)
  const words = placed.filter((line) => line !== tune)
  return {
    ...silentFlow,
    staves,
    ...(tune ? { lyrics: tune.verses } : {}),
    ...(words.length > 0 ? { words } : {}),
  }
}

export function joinMovements(
  movements: readonly { readonly title?: string; readonly music: PieceMusic }[],
): PieceMusic | null {
  const staffCount = (music: PieceMusic) => playersOf(music).flatMap(ownStavesOf).length
  const [fullest] = movements.toSorted((a, b) => staffCount(b.music) - staffCount(a.music))
  if (!fullest) return null
  const whole = withEveryExtra(
    fullest.music,
    movements.map(({ music }) => music),
  )
  const cast = playersOf(whole)
  const flows: Flow[] = []
  let song = songMusicOf(whole)
  for (const { title, music } of movements) {
    const matches = matched(cast, playersOf(music))
    if (!matches) return null
    const playing = cast.filter((player) => matches.has(player)).map((player) => player.id)
    const named = flowTitle(flowOf(music).title ?? title ?? '')
    const id = `f${flows.length + 1}`
    const seated = placesSeated(music, whole, matches)
    const own = seatedPlaces(music, matches, seated)
    const custom = music === fullest.music ? whole.layouts?.custom : undefined
    song = withMovementPlaces(song, id, {
      ...own,
      layouts: { ...own.layouts, ...(custom ? { custom } : {}) },
    })
    flows.push({
      id,
      ...(named ? { title: named } : {}),
      ...(playing.length < cast.length ? { players: playing } : {}),
      music: seatedMusic(music, whole, seated),
    })
  }
  return flows.length > MOST_FLOWS || movements.some(({ music }) => songFlows(music).length > 1)
    ? null
    : musicOfFlows(song, flows)
}
