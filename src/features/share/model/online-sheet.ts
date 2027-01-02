import { freshNumber, sameValue } from '@/shared/lib'
import { defaultPattern } from '@/entities/pattern'
import {
  bandTempo,
  chordTrackOf,
  chordTrackSong,
  defaultBand,
  MOST_CHORD_TRACKS,
  personalSongId,
  sameTrack,
  selectChordTrackSongs,
  sheetOfTrack,
  TRACK_NAME_MAX,
  trackName,
  type AgreedSheet,
  type ChordTrack,
  type ChordTrackSong,
  type OnlineLink,
  type PersonalSong,
  type PiecesStore,
} from '@/entities/piece'
import type { ChordSharePort, OnlineSheet } from '@/shared/api/chord-share'
import type { NetResult } from '@/shared/api/network'
import { mergeSheetTexts, sheetToText, textToSheet } from '@piano/music/arrangement'

export interface SharedTrack {
  readonly id: string
  readonly name: string
  readonly online: OnlineLink | null
}

const SHEET_KEY_FROM = 100_000_000

const onlineSheetKey = (id: string): string =>
  `sheet-${SHEET_KEY_FROM + Number(id.slice(id.indexOf('-') + 1))}`

const songOf = (store: PiecesStore, id: string) => chordTrackSong(store.getState(), id)

const linkOf = (store: PiecesStore, id: string): OnlineLink | undefined =>
  store.getState().chordTracks.links[id]

const textOf = (track: ChordTrack): string => {
  const sheet = sheetOfTrack(track)
  return sheet ? sheetToText(sheet) : ''
}

const trackOfText = (text: string): ChordTrack | null => {
  const sheet = textToSheet(text)
  return sheet ? chordTrackOf(sheet) : null
}

const contentOf = (song: ChordTrackSong, text: string): AgreedSheet => ({
  body: text,
  style: song.band.style,
  tempo: bandTempo(song.tempo, song.tempo),
})

const pick = <T>(base: T, mine: T, theirs: T): T => (mine === base ? theirs : mine)

const merge = (base: AgreedSheet, mine: AgreedSheet, theirs: AgreedSheet): AgreedSheet => ({
  body: mergeSheetTexts(base.body, mine.body, theirs.body),
  style: pick(base.style, mine.style, theirs.style),
  tempo: pick(base.tempo, mine.tempo, theirs.tempo),
})

const sheetOf = ({ body, style, tempo }: AgreedSheet): AgreedSheet => ({ body, style, tempo })

function withLink(store: PiecesStore, id: string, link: OnlineLink): void {
  store.setState((state) => ({
    chordTracks: { ...state.chordTracks, links: { ...state.chordTracks.links, [id]: link } },
  }))
}

function withSongTrack(
  store: PiecesStore,
  id: string,
  change: (song: PersonalSong) => Partial<PersonalSong>,
  draft: ChordTrack | null,
): void {
  store.setState((state) => {
    const { [id]: _was, ...drafts } = state.chordTracks.drafts
    return {
      songs: state.songs.map((song) => (song.id === id ? { ...song, ...change(song) } : song)),
      chordTracks: { ...state.chordTracks, drafts: draft ? { ...drafts, [id]: draft } : drafts },
    }
  })
}

export async function shareSheet(
  port: ChordSharePort,
  store: PiecesStore,
  id: string,
  canEdit: boolean,
): Promise<NetResult<string>> {
  const song = songOf(store, id)
  const link = linkOf(store, id)
  if (!song) return { ok: false, reason: 'refused' }
  if (link && !link.mine) return { ok: true, value: link.id }
  const name = song.name.slice(0, TRACK_NAME_MAX).trim()
  const agreed = contentOf(song, textOf(song.track))
  const shared = await port.share(onlineSheetKey(id), name, agreed, canEdit)
  if (!shared.ok) return shared
  const read = await port.read(shared.value)
  const revision = read.ok && read.value ? read.value.revision : 0
  const now = songOf(store, id)
  const unsent = now !== undefined && !sameValue(contentOf(now, textOf(now.track)), agreed)
  withLink(store, id, { id: shared.value, canEdit, mine: true, revision, unsent, agreed })
  return shared
}

export async function setSheetAccess(
  port: ChordSharePort,
  store: PiecesStore,
  id: string,
  canEdit: boolean,
): Promise<NetResult<string>> {
  const link = linkOf(store, id)
  if (!link?.mine) return { ok: false, reason: 'refused' }
  const set = await port.setAccess(link.id, canEdit)
  if (!set.ok) return set
  withLink(store, id, { ...(linkOf(store, id) ?? link), canEdit })
  return { ok: true, value: link.id }
}

export function takeOnline(store: PiecesStore, id: string, online: OnlineSheet): void {
  const song = songOf(store, id)
  if (!song) return
  const was = linkOf(store, id)
  const { canEdit, mine, revision } = online
  const held = was?.unsent === true
  if (held && (mine || canEdit)) return withLink(store, id, { ...was, canEdit, mine })
  const agreed = sheetOf(online)
  const before = was?.agreed ?? contentOf(song, textOf(song.track))
  withLink(store, id, { id: was?.id ?? '', canEdit, mine, revision, unsent: false, agreed })
  const track = trackOfText(online.body)
  if (!track) return
  const own = song.draft ?? (held ? song.track : null)
  const base = held ? before.body : textOf(song.track)
  const merged = own && trackOfText(mergeSheetTexts(base, textOf(own), textOf(track)))
  withSongTrack(
    store,
    id,
    (now) => ({
      ...track,
      title: online.mine ? now.title : (trackName(online.name) ?? now.title),
      tempo: pick(before.tempo, now.tempo, online.tempo),
      band: { ...song.band, style: pick(before.style, song.band.style, online.style) },
    }),
    merged && sameTrack(merged, track) ? null : merged,
  )
}

export async function saveOnline(
  port: ChordSharePort,
  store: PiecesStore,
  id: string,
): Promise<NetResult<number>> {
  const song = songOf(store, id)
  const link = linkOf(store, id)
  if (!song || !link || !(link.mine || link.canEdit)) return { ok: false, reason: 'refused' }
  const agreed = link.agreed ?? contentOf(song, textOf(song.track))
  const mine = song.draft ?? song.track
  withSongTrack(store, id, () => mine, null)
  withLink(store, id, { ...link, unsent: true, agreed })
  return send(port, store, id, agreed, contentOf(song, textOf(mine)))
}

export async function sendUnsent(
  port: ChordSharePort,
  store: PiecesStore,
  id: string,
): Promise<NetResult<number> | null> {
  const song = songOf(store, id)
  const link = linkOf(store, id)
  if (!song || !link?.unsent) return null
  const mine = contentOf(song, textOf(song.track))
  return send(port, store, id, link.agreed ?? mine, mine)
}

async function send(
  port: ChordSharePort,
  store: PiecesStore,
  id: string,
  base: AgreedSheet,
  mine: AgreedSheet,
): Promise<NetResult<number>> {
  const song = songOf(store, id)
  const link = linkOf(store, id)
  if (!song || !link) return { ok: false, reason: 'refused' }
  const remote = await port.read(link.id)
  if (!remote.ok) return remote
  const merged =
    remote.value && remote.value.revision > link.revision ? merge(base, mine, remote.value) : mine
  const written = await port.write(link.id, merged)
  if (!written.ok) return written
  const latest = songOf(store, id)
  const now = linkOf(store, id)
  if (!latest || !now) return written
  const kept = merge(mine, contentOf(latest, textOf(latest.track)), merged)
  const track = trackOfText(kept.body)
  if (track)
    withSongTrack(
      store,
      id,
      () => ({ ...track, tempo: kept.tempo, band: { ...latest.band, style: kept.style } }),
      latest.draft,
    )
  const unsent = !sameValue(kept, merged)
  withLink(store, id, { ...now, revision: written.value, agreed: merged, unsent })
  return written
}

type OpenedLink =
  { readonly as: 'sheet'; readonly id: string } | { readonly as: 'gone' } | { readonly as: 'full' }

export async function openLink(
  port: ChordSharePort,
  store: PiecesStore,
  linkId: string,
): Promise<NetResult<OpenedLink>> {
  const gone = { ok: true, value: { as: 'gone' } } as const
  const read = await port.read(linkId)
  const { links } = store.getState().chordTracks
  const kept = Object.keys(links).find((id) => links[id]?.id === linkId && songOf(store, id))
  const held =
    kept === undefined ? undefined : ({ ok: true, value: { as: 'sheet', id: kept } } as const)
  if (!read.ok) return held ?? read
  if (!read.value) return held ?? gone
  if (kept && held) {
    takeOnline(store, kept, read.value)
    return held
  }
  const state = store.getState()
  const track = trackOfText(read.value.body)
  if (!track) return gone
  if (selectChordTrackSongs(state).length >= MOST_CHORD_TRACKS)
    return { ok: true, value: { as: 'full' } }
  const id = personalSongId(freshNumber())
  const song: PersonalSong = {
    id,
    title: trackName(read.value.name) ?? id,
    ...track,
    tempo: read.value.tempo,
    pattern: defaultPattern('song'),
    band: { ...defaultBand(), style: read.value.style },
    added: new Date().toISOString(),
  }
  store.setState({
    songs: [song, ...state.songs],
    chordTracks: {
      ...state.chordTracks,
      links: {
        ...state.chordTracks.links,
        [id]: {
          id: linkId,
          canEdit: read.value.canEdit,
          mine: read.value.mine,
          revision: read.value.revision,
          unsent: false,
          agreed: sheetOf(read.value),
        },
      },
    },
  })
  return { ok: true, value: { as: 'sheet', id } }
}
