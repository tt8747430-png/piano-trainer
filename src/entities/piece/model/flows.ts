import type { PieceMusic } from './music'
import { playersOf } from './players'

import { freshNumber } from '@/shared/lib'
import { everyFormat } from './every-format'
import { placesKept, placesReplaced, placesShown, type PlacedSong } from './movement-places'
import { FLOW_ID } from './piece-layout'
import { NO_CHORD } from './bar-tokens'
import { sectionToken } from './section-mark'
import {
  FLOW_FIELDS,
  type ChartPiece,
  type Flow,
  type FlowCast,
  type FlowFocus,
  type FlowId,
  type FlowMusic,
  type PieceId,
  type PlayerId,
} from './types'

export const FIRST_FLOW: FlowId = 'f1'

export const isFlowId = (value: unknown): value is FlowId =>
  typeof value === 'string' && FLOW_ID.test(value)
export const FLOW_TITLE_MAX = 80
export const MOST_FLOWS = 99

type SongMusic = Omit<PieceMusic, keyof FlowMusic | 'flow'>

interface SavedMusic extends SongMusic {
  readonly flows: readonly Flow[]
}

export function flowMusicOf(music: FlowMusic): FlowMusic {
  const {
    key,
    meter,
    timeSymbol,
    timeHidden,
    grouping,
    tempoUnit,
    tempoText,
    tempo,
    tempoTo,
    pattern,
    lines,
    staves,
    hands,
    ossia,
    handSpans,
    ossiaSpans,
    lyrics,
    words,
    pedal,
    header,
    notation,
  } = music
  return {
    key,
    meter,
    ...(timeSymbol ? { timeSymbol } : {}),
    ...(timeHidden ? { timeHidden } : {}),
    ...(grouping ? { grouping } : {}),
    ...(tempoUnit ? { tempoUnit } : {}),
    ...(tempoText ? { tempoText } : {}),
    tempo,
    ...(tempoTo ? { tempoTo } : {}),
    pattern,
    lines,
    ...(staves ? { staves } : {}),
    ...(hands ? { hands } : {}),
    ...(ossia ? { ossia } : {}),
    ...(handSpans ? { handSpans } : {}),
    ...(ossiaSpans ? { ossiaSpans } : {}),
    ...(lyrics ? { lyrics } : {}),
    ...(words ? { words } : {}),
    ...(pedal ? { pedal } : {}),
    ...(header ? { header } : {}),
    ...(notation ? { notation } : {}),
  }
}

export const singsInAnyFlow = (
  lyrics: readonly string[] | undefined,
  flow: FlowFocus | undefined,
): boolean =>
  [
    lyrics,
    ...[...(flow?.before ?? []), ...(flow?.after ?? [])].map(({ music }) => music.lyrics),
  ].some((verses) => verses !== undefined && verses.length > 0)

export function songMusicOf(music: SongMusic & Pick<PieceMusic, 'flow'>): SongMusic {
  const { title, leadSheet, pianoAt, lyricsOn, groups, styles, playback } = music
  const { players, layouts } = placesShown(music, flowOf(music).id, FIRST_FLOW)
  return {
    ...(title === undefined ? {} : { title }),
    ...(leadSheet ? { leadSheet } : {}),
    ...(pianoAt === undefined ? {} : { pianoAt }),
    ...(lyricsOn === undefined ? {} : { lyricsOn }),
    ...(players ? { players } : {}),
    ...(groups ? { groups } : {}),
    ...(layouts ? { layouts } : {}),
    ...(styles ? { styles } : {}),
    ...(playback ? { playback } : {}),
  }
}

const castOf = (cast: FlowCast | undefined): FlowCast => ({
  id: cast?.id ?? FIRST_FLOW,
  ...(cast?.title ? { title: cast.title } : {}),
  ...(cast?.players ? { players: cast.players } : {}),
})

export const flowOf = (music: Pick<PieceMusic, 'flow'>): FlowCast => castOf(music.flow)

const BETWEEN_SONG_AND_MOVEMENT = '/'

export const flowKey = (songId: PieceId, id: FlowId): PieceId =>
  id === FIRST_FLOW ? songId : `${songId}${BETWEEN_SONG_AND_MOVEMENT}${id}`

export const movementKey = (songId: PieceId, music: Pick<PieceMusic, 'flow'>): PieceId =>
  flowKey(songId, flowOf(music).id)

export const isMovementOf = (key: PieceId, songId: PieceId): boolean =>
  key === songId || key.startsWith(`${songId}${BETWEEN_SONG_AND_MOVEMENT}`)

export const songFlows = (music: PieceMusic): readonly Flow[] => [
  ...(music.flow?.before ?? []),
  { ...flowOf(music), music: flowMusicOf(music) },
  ...(music.flow?.after ?? []),
]

export const hasFlows = (music: Pick<PieceMusic, 'flow'>): boolean =>
  (music.flow?.before.length ?? 0) + (music.flow?.after.length ?? 0) > 0

function focusOf(flows: readonly Flow[], at: number): FlowFocus | undefined {
  const flow = flows[at]
  if (!flow) return undefined
  const cast = castOf(flow)
  const before = flows.slice(0, at)
  const after = flows.slice(at + 1)
  const plain =
    before.length === 0 &&
    after.length === 0 &&
    cast.id === FIRST_FLOW &&
    cast.title === undefined &&
    cast.players === undefined
  return plain ? undefined : { ...cast, before, after }
}

export function musicOfFlows(song: SongMusic, flows: readonly Flow[], id?: FlowId): PieceMusic {
  const found = flows.findIndex((flow) => flow.id === id)
  const at = found < 0 ? 0 : found
  const flow = flows[at]
  if (!flow) throw new RangeError('A song holds at least one movement')
  const focus = focusOf(flows, at)
  const shown = placesShown(songMusicOf(song), FIRST_FLOW, flow.id)
  return {
    ...placesKept(shown, new Set(flows.map((each) => each.id))),
    ...flowMusicOf(flow.music),
    ...(focus ? { flow: focus } : {}),
  }
}

export const focusFlow = (music: PieceMusic, id: FlowId): PieceMusic =>
  flowOf(music).id === id ? music : musicOfFlows(songMusicOf(music), songFlows(music), id)

export const savedMusic = (music: PieceMusic): SavedMusic => ({
  ...songMusicOf(music),
  flows: songFlows(music).map(({ id, title, players, music: flow }) => ({
    id,
    ...(title ? { title } : {}),
    ...(players ? { players } : {}),
    music: flowMusicOf(flow),
  })),
})

export const withMovementPlaces = (song: SongMusic, id: FlowId, own: PlacedSong): SongMusic =>
  placesShown(placesReplaced(placesShown(song, FIRST_FLOW, id), own), id, FIRST_FLOW)

export const newFlowId = (): FlowId => `f${freshNumber()}`

export function withFlowsListed(
  song: SongMusic,
  change: (listed: readonly FlowId[]) => readonly FlowId[],
): SongMusic {
  if (!song.layouts) return song
  const layouts = everyFormat(song.layouts, ({ flows, ...format }) => {
    const listed = flows ? change(flows) : []
    return listed.length > 0 ? { ...format, flows: listed } : format
  })
  return { ...song, layouts }
}

export function flowTitle(text: string): string | undefined {
  const title = text.trim().slice(0, FLOW_TITLE_MAX).trim()
  return title === '' ? undefined : title
}

const BLANK_LINE = `${sectionToken({ kind: 'verse' })} ${NO_CHORD}`

function blankFlow(music: FlowMusic): FlowMusic {
  const {
    key,
    meter,
    timeSymbol,
    timeHidden,
    grouping,
    tempoUnit,
    tempo,
    pattern,
    staves,
    notation,
  } = music
  return {
    key,
    meter,
    ...(timeSymbol ? { timeSymbol } : {}),
    ...(timeHidden ? { timeHidden } : {}),
    ...(grouping ? { grouping } : {}),
    ...(tempoUnit ? { tempoUnit } : {}),
    tempo,
    pattern,
    lines: [BLANK_LINE],
    ...(staves
      ? {
          staves: staves.map(({ spans: _spans, notes: _notes, extra, ...staff }) => ({
            ...staff,
            ...(extra ? { extra: { ...extra, bars: [] } } : {}),
            notes: '',
          })),
        }
      : {}),
    ...(notation ? { notation } : {}),
  }
}

export function addFlow(music: PieceMusic): PieceMusic {
  const flows = songFlows(music)
  if (flows.length >= MOST_FLOWS) return music
  const at = flows.findIndex((flow) => flow.id === flowOf(music).id)
  const added: Flow = { id: newFlowId(), music: blankFlow(flowMusicOf(music)) }
  const next = [...flows.slice(0, at + 1), added, ...flows.slice(at + 1)]
  return musicOfFlows(songMusicOf(music), next, added.id)
}

export function renameFlow(music: PieceMusic, id: FlowId, text: string): PieceMusic {
  const title = flowTitle(text)
  const flows = songFlows(music).map((flow) => {
    if (flow.id !== id) return flow
    const { title: _old, ...rest } = flow
    return title === undefined ? rest : { ...rest, title }
  })
  return musicOfFlows(songMusicOf(music), flows, flowOf(music).id)
}

export function setFlowPlayers(
  music: PieceMusic,
  id: FlowId,
  players: readonly PlayerId[] | undefined,
): PieceMusic {
  const everyone = playersOf(music).map((player) => player.id)
  const playing = players && everyone.filter((each) => players.includes(each))
  const all = !playing || playing.length === 0 || playing.length === everyone.length
  const flows = songFlows(music).map((flow) => {
    if (flow.id !== id) return flow
    const { players: _old, ...rest } = flow
    return all ? rest : { ...rest, players: playing }
  })
  return musicOfFlows(songMusicOf(music), flows, flowOf(music).id)
}

export function deleteFlow(music: PieceMusic, id: FlowId): PieceMusic {
  const flows = songFlows(music)
  const at = flows.findIndex((flow) => flow.id === id)
  if (at < 0 || flows.length < 2) return music
  const kept = flows.filter((flow) => flow.id !== id)
  const shown = flowOf(music).id === id ? kept[Math.max(0, at - 1)]?.id : flowOf(music).id
  const song = withFlowsListed(songMusicOf(music), (listed) => listed.filter((each) => each !== id))
  return musicOfFlows(song, kept, shown)
}

export function moveFlow(music: PieceMusic, id: FlowId, by: -1 | 1): PieceMusic {
  const flows = [...songFlows(music)]
  const at = flows.findIndex((flow) => flow.id === id)
  const to = at + by
  const moved = flows[at]
  const other = flows[to]
  if (!moved || !other) return music
  flows[to] = moved
  flows[at] = other
  return musicOfFlows(songMusicOf(music), flows, flowOf(music).id)
}

const isSongField = (field: string): boolean =>
  field !== 'flow' && !FLOW_FIELDS.some((each) => each === field)

export function savedPiece(piece: ChartPiece): Readonly<Record<string, unknown>> {
  const song = Object.fromEntries(Object.entries(piece).filter(([field]) => isSongField(field)))
  return { ...song, ...savedMusic(piece) }
}

export const flowCasts = (music: Pick<PieceMusic, 'flow'>): readonly FlowCast[] => [
  ...(music.flow?.before ?? []).map(castOf),
  castOf(music.flow),
  ...(music.flow?.after ?? []).map(castOf),
]
