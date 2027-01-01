import { isRecord, isText } from '@/shared/lib'
import { isSheetMeter } from '@piano/music/arrangement'
import { sheetOfTrack, type ChordTrack } from './chord-track'
import { isKeyText } from './key-text'
import { bandOf, bandTempo, defaultBand, type SongBand } from './song-band'

export interface AgreedSheet {
  readonly body: string
  readonly style: string
  readonly tempo: number
}

export interface OnlineLink {
  readonly id: string
  readonly canEdit: boolean
  readonly mine: boolean
  readonly revision: number
  readonly unsent: boolean
  readonly agreed?: AgreedSheet
}

export interface TrackInHand extends ChordTrack {
  readonly name: string | null
  readonly tempo: number
  readonly band: SongBand
}

export interface ChordTracks {
  readonly inHand: TrackInHand
  readonly drafts: Readonly<Record<string, ChordTrack>>
  readonly links: Readonly<Record<string, OnlineLink>>
  readonly recent: readonly string[]
}

export const IN_HAND = 'in-hand'
export const MOST_RECENT_TRACKS = 5
export const MOST_CHORD_TRACKS = 100
export const TRACK_NAME_MAX = 60
export const NEW_TRACK_TEMPO = 100

export function trackName(name: string): string | null {
  const trimmed = name.trim()
  return trimmed.length > 0 && trimmed.length <= TRACK_NAME_MAX ? trimmed : null
}

const EMPTY_TRACK: ChordTrack = { key: 'C', meter: '4/4', lines: ['{verse} _'] }

export const newTrackInHand = (): TrackInHand => ({
  name: null,
  ...EMPTY_TRACK,
  tempo: NEW_TRACK_TEMPO,
  band: defaultBand(),
})

export const newChordTracks = (): ChordTracks => ({
  inHand: newTrackInHand(),
  drafts: {},
  links: {},
  recent: [],
})

function trackOfSaved(saved: unknown): ChordTrack | null {
  if (!isRecord(saved)) return null
  const { key, meter, lines } = saved
  if (!isKeyText(key) || !isSheetMeter(meter) || !Array.isArray(lines)) return null
  if (!lines.every(isText)) return null
  const track = { key, meter, lines }
  return sheetOfTrack(track) ? track : null
}

function inHandOf(saved: unknown): TrackInHand {
  const track = trackOfSaved(saved)
  if (!isRecord(saved) || !track) return newTrackInHand()
  const name = isText(saved.name) ? trackName(saved.name) : null
  return {
    name,
    ...track,
    tempo: bandTempo(saved.tempo, NEW_TRACK_TEMPO),
    band: bandOf(saved.band),
  }
}

const LINK_ID = /^[0-9a-f-]{36}$/

function agreedOf(saved: unknown): { agreed?: AgreedSheet } {
  if (!isRecord(saved) || !isText(saved.body) || !isText(saved.style)) return {}
  return {
    agreed: {
      body: saved.body,
      style: saved.style,
      tempo: bandTempo(saved.tempo, NEW_TRACK_TEMPO),
    },
  }
}

export function onlineLinkOf(saved: unknown): OnlineLink | null {
  if (!isRecord(saved) || !isText(saved.id) || !LINK_ID.test(saved.id)) return null
  const revision = saved.revision
  return {
    id: saved.id,
    canEdit: saved.canEdit === true,
    mine: saved.mine === true,
    revision:
      typeof revision === 'number' && Number.isFinite(revision)
        ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.round(revision)))
        : 0,
    unsent: saved.unsent === true,
    ...agreedOf(saved.agreed),
  }
}

export const sameTrack = (a: ChordTrack, b: ChordTrack | undefined): boolean =>
  b !== undefined &&
  a.key === b.key &&
  a.meter === b.meter &&
  a.lines.join('\n') === b.lines.join('\n')

export function chordTracksOf(saved: unknown, songs: ReadonlyMap<string, ChordTrack>): ChordTracks {
  if (!isRecord(saved)) return newChordTracks()
  const drafts: Record<string, ChordTrack> = {}
  for (const [id, track] of Object.entries(isRecord(saved.drafts) ? saved.drafts : {})) {
    const draft = trackOfSaved(track)
    if (draft && songs.has(id) && !sameTrack(draft, songs.get(id))) drafts[id] = draft
  }
  const links: Record<string, OnlineLink> = {}
  for (const [id, link] of Object.entries(isRecord(saved.links) ? saved.links : {})) {
    const read = onlineLinkOf(link)
    if (read && songs.has(id)) links[id] = read
  }
  const recent = (Array.isArray(saved.recent) ? saved.recent : [])
    .filter(
      (id: unknown, at: number, all: readonly unknown[]): id is string =>
        (id === IN_HAND || (isText(id) && songs.has(id))) && all.indexOf(id) === at,
    )
    .slice(0, MOST_RECENT_TRACKS)
  return { inHand: inHandOf(saved.inHand), drafts, links, recent }
}
