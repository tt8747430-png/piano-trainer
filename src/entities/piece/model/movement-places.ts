import type { Moves } from '@piano/music/notation'
import { everyFormat } from './every-format'
import type { LayoutFormat, LayoutPlaces } from './piece-layout'
import { countedRef, UNDIVIDED } from './rebar'
import type { Divisi, DivisiChange, FlowId, Player, SongLayouts } from './types'

export interface PlacedSong {
  readonly layouts?: SongLayouts
  readonly players?: readonly Player[]
}

type ByFlow<Value> = Readonly<Record<FlowId, Value>>

const isEmpty = (value: object): boolean => Object.keys(value).length === 0

const movesWhere = (moves: Moves | undefined, counted: boolean): Moves =>
  Object.fromEntries(
    Object.entries(moves ?? {}).filter(([ref]) => (countedRef(ref) !== null) === counted),
  )

function placesOf({ moves, cues }: LayoutPlaces): LayoutPlaces {
  const counted = movesWhere(moves, true)
  return { ...(isEmpty(counted) ? {} : { moves: counted }), ...(cues ? { cues } : {}) }
}

function withPlaces(format: LayoutFormat, { moves, cues }: LayoutPlaces): LayoutFormat {
  const { moves: was, cues: _cues, ...rest } = format
  const placed = { ...movesWhere(was, false), ...moves }
  return { ...rest, ...(isEmpty(placed) ? {} : { moves: placed }), ...(cues ? { cues } : {}) }
}

function swapped<Value>(
  movements: ByFlow<Value> | undefined,
  from: FlowId,
  own: Value | undefined,
  to: FlowId,
): { readonly shown: Value | undefined; readonly movements?: ByFlow<Value> } {
  const { [to]: shown, ...others } = movements ?? {}
  const next = own === undefined ? others : { ...others, [from]: own }
  return { shown, ...(isEmpty(next) ? {} : { movements: next }) }
}

function formatShown(format: LayoutFormat, from: FlowId, to: FlowId): LayoutFormat {
  const { movements: was, ...rest } = format
  const own = placesOf(rest)
  const { shown, ...movements } = swapped(was, from, isEmpty(own) ? undefined : own, to)
  return { ...withPlaces(rest, shown ?? {}), ...movements }
}

function divisiShown({ staves, changes, movements: was }: Divisi, from: FlowId, to: FlowId) {
  const isDivided = changes.some(({ parts }) => parts > 1)
  const { shown, ...movements } = swapped(was, from, isDivided ? changes : undefined, to)
  return { staves, changes: shown ?? UNDIVIDED, ...movements }
}

const everyDivisi = (
  players: readonly Player[],
  change: (divisi: Divisi, player: Player, at: number) => Divisi,
): readonly Player[] =>
  players.map((player) => ({
    ...player,
    instruments: player.instruments.map((instrument, at) =>
      instrument.divisi
        ? { ...instrument, divisi: change(instrument.divisi, player, at) }
        : instrument,
    ),
  }))

export const placesShown = <Song extends PlacedSong>(song: Song, from: FlowId, to: FlowId): Song =>
  from === to
    ? song
    : {
        ...song,
        ...(song.layouts
          ? { layouts: everyFormat(song.layouts, (format) => formatShown(format, from, to)) }
          : {}),
        ...(song.players
          ? { players: everyDivisi(song.players, (divisi) => divisiShown(divisi, from, to)) }
          : {}),
      }

function keptMovements<Value>(
  movements: ByFlow<Value> | undefined,
  flows: ReadonlySet<FlowId>,
): { readonly movements?: ByFlow<Value> } {
  const kept = Object.entries(movements ?? {}).filter(([id]) => flows.has(id))
  return kept.length > 0 ? { movements: Object.fromEntries(kept) } : {}
}

export const placesKept = <Song extends PlacedSong>(
  song: Song,
  flows: ReadonlySet<FlowId>,
): Song => ({
  ...song,
  ...(song.layouts
    ? {
        layouts: everyFormat(song.layouts, ({ movements, ...format }) => ({
          ...format,
          ...keptMovements(movements, flows),
        })),
      }
    : {}),
  ...(song.players
    ? {
        players: everyDivisi(song.players, ({ movements, ...divisi }) => ({
          ...divisi,
          ...keptMovements(movements, flows),
        })),
      }
    : {}),
})

function layoutsPlaced(layouts: SongLayouts, own: SongLayouts): SongLayouts {
  const placed = (format: LayoutFormat = {}, places: LayoutFormat = {}) =>
    withPlaces(format, placesOf(places))
  const score = placed(layouts.score, own.score)
  const parts = Object.fromEntries(
    Object.keys({ ...layouts.parts, ...own.parts }).flatMap((id) => {
      const part = placed(layouts.parts?.[id], own.parts?.[id])
      return isEmpty(part) ? [] : [[id, part] as const]
    }),
  )
  const custom = layouts.custom?.map(({ format: was, ...layout }) => {
    const format = placed(was, own.custom?.find(({ id }) => id === layout.id)?.format)
    return { ...layout, ...(isEmpty(format) ? {} : { format }) }
  })
  return {
    ...(isEmpty(score) ? {} : { score }),
    ...(isEmpty(parts) ? {} : { parts }),
    ...(custom ? { custom } : {}),
  }
}

export function placesReplaced<Song extends PlacedSong>(song: Song, own: PlacedSong): Song {
  const layouts = layoutsPlaced(song.layouts ?? {}, own.layouts ?? {})
  const changesOf = ({ staves }: Divisi, player: Player, at: number): readonly DivisiChange[] =>
    own.players
      ?.find(({ id }) => id === player.id)
      ?.instruments[at]?.divisi?.changes.map(({ bar, parts }) => ({
        bar,
        parts: Math.min(parts, staves.length + 1),
      })) ?? UNDIVIDED
  return {
    ...song,
    ...(song.layouts || !isEmpty(layouts) ? { layouts } : {}),
    ...(song.players
      ? {
          players: everyDivisi(song.players, (divisi, player, at) => ({
            ...divisi,
            changes: changesOf(divisi, player, at),
          })),
        }
      : {}),
  }
}
