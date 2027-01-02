import { isRecord, listOf, recordOf } from '@/shared/lib'
import { FIRST_FLOW } from './flows'
import { countedRef } from './rebar'
import type { FlowId } from './types'

type Body = Record<string, unknown>

const isEmpty = (value: object): boolean => Object.keys(value).length === 0

const forEach = <Value>(ids: readonly FlowId[], value: Value): Readonly<Record<FlowId, Value>> =>
  Object.fromEntries(ids.map((id) => [id, value]))

function formatCopied(format: unknown, ids: readonly FlowId[]): unknown {
  if (!isRecord(format)) return format
  const moves = Object.fromEntries(
    Object.entries(recordOf(format.moves)).filter(([ref]) => countedRef(ref) !== null),
  )
  const places = {
    ...(isEmpty(moves) ? {} : { moves }),
    ...(listOf(format.cues).length > 0 ? { cues: format.cues } : {}),
  }
  return isEmpty(places) ? format : { ...format, movements: forEach(ids, places) }
}

function layoutsCopied(layouts: unknown, ids: readonly FlowId[]): unknown {
  if (!isRecord(layouts)) return layouts
  const { score, parts, custom } = layouts
  return {
    ...layouts,
    ...(score === undefined ? {} : { score: formatCopied(score, ids) }),
    ...(isRecord(parts)
      ? {
          parts: Object.fromEntries(
            Object.entries(parts).map(([id, format]) => [id, formatCopied(format, ids)]),
          ),
        }
      : {}),
    ...(Array.isArray(custom)
      ? {
          custom: custom.map((layout: unknown) =>
            isRecord(layout) && layout.format !== undefined
              ? { ...layout, format: formatCopied(layout.format, ids) }
              : layout,
          ),
        }
      : {}),
  }
}

const instrumentCopied = (instrument: unknown, ids: readonly FlowId[]): unknown =>
  isRecord(instrument) && isRecord(instrument.divisi)
    ? {
        ...instrument,
        divisi: { ...instrument.divisi, movements: forEach(ids, instrument.divisi.changes) },
      }
    : instrument

const playersCopied = (players: readonly unknown[], ids: readonly FlowId[]): unknown[] =>
  players.map((player) =>
    isRecord(player) && Array.isArray(player.instruments)
      ? {
          ...player,
          instruments: player.instruments.map((each: unknown) => instrumentCopied(each, ids)),
        }
      : player,
  )

function placesCopied(body: Body, flows: Iterable<FlowId>): Body {
  const ids = [...new Set(flows)].filter((id) => id !== FIRST_FLOW)
  if (ids.length === 0) return body
  const { layouts, players } = body
  return {
    ...body,
    ...(layouts === undefined ? {} : { layouts: layoutsCopied(layouts, ids) }),
    ...(Array.isArray(players) ? { players: playersCopied(players, ids) } : {}),
  }
}

const idsOf = (flows: unknown): readonly FlowId[] =>
  listOf(flows).flatMap((flow) => (isRecord(flow) && typeof flow.id === 'string' ? [flow.id] : []))

export const songPlacesPerMovement = (song: Body): Body => placesCopied(song, idsOf(song.flows))

const bodyPlaced = (song: unknown): unknown => (isRecord(song) ? songPlacesPerMovement(song) : song)

function changesPlaced(changes: unknown, source: readonly FlowId[]): unknown {
  if (!isRecord(changes) || !isRecord(changes.set)) return changes
  const flows = Array.isArray(changes.movements)
    ? idsOf(changes.movements)
    : [...source, ...Object.keys(recordOf(changes.flows))]
  return { ...changes, set: placesCopied(changes.set, flows) }
}

export function placesPerMovement(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { songs, versions, songVersions } = saved
  const prints = recordOf(saved.versionBasePrints)
  const songIds = (id: string): readonly FlowId[] =>
    listOf(songs).flatMap((song) => (isRecord(song) && song.id === id ? idsOf(song.flows) : []))
  const listPlaced = (id: string, all: unknown): unknown => {
    if (!isRecord(all) || !Array.isArray(all.list)) return all
    const source = [
      ...songIds(id),
      ...Object.values(recordOf(all.basePrints)).flatMap((each) => Object.keys(recordOf(each))),
    ]
    return {
      ...all,
      list: all.list.map((version: unknown) =>
        isRecord(version)
          ? { ...version, changes: changesPlaced(version.changes, source) }
          : version,
      ),
    }
  }
  return {
    ...saved,
    ...(Array.isArray(songs) ? { songs: songs.map(bodyPlaced) } : {}),
    ...(isRecord(versions)
      ? {
          versions: Object.fromEntries(
            Object.entries(versions).map(([id, changes]) => [
              id,
              changesPlaced(changes, [...songIds(id), ...Object.keys(recordOf(prints[id]))]),
            ]),
          ),
        }
      : {}),
    ...(isRecord(songVersions)
      ? {
          songVersions: Object.fromEntries(
            Object.entries(songVersions).map(([id, all]) => [id, listPlaced(id, all)]),
          ),
        }
      : {}),
  }
}

export const historyPlacesPerMovement = (saved: unknown): unknown =>
  isRecord(saved) && isRecord(saved.moments)
    ? {
        ...saved,
        moments: Object.fromEntries(
          Object.entries(saved.moments).map(([key, moments]) => [
            key,
            Array.isArray(moments)
              ? moments.map((moment: unknown) =>
                  isRecord(moment) ? { ...moment, music: bodyPlaced(moment.music) } : moment,
                )
              : moments,
          ]),
        ),
      }
    : saved
