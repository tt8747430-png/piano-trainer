import { freshNumber } from '@/shared/lib'
import { defaultPattern } from '@/entities/pattern'
import {
  bandTempo,
  chordTrackOf,
  chordTrackSong,
  defaultBand,
  MOST_CHORD_TRACKS,
  personalSongId,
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
  withLink(store, id, { id: shared.value, canEdit, mine: true, revision, unsent: false, agreed })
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
  withLink(store, id, { ...link, canEdit })
  return { ok: true, value: link.id }
}

export function takeOnline(store: PiecesStore, id: string, online: OnlineSheet): void {
  const song = songOf(store, id)
  if (!song) return
  const was = linkOf(store, id)
  const { canEdit, mine, revision } = online
  if (was?.unsent) return withLink(store, id, { ...was, canEdit, mine })
  const agreed = sheetOf(online)
  const before = was?.agreed ?? contentOf(song, textOf(song.track))
  withLink(store, id, { id: was?.id ?? '', canEdit, mine, revision, unsent: false, agreed })
  const track = trackOfText(online.body)
  if (!track) return
  const merged = song.draft
    ? trackOfText(mergeSheetTexts(textOf(song.track), textOf(song.draft), textOf(track)))
    : null
  withSongTrack(
    store,
    id,
    (now) => ({
      ...track,
      title: online.mine ? now.title : (trackName(online.name) ?? now.title),
      tempo: pick(before.tempo, now.tempo, online.tempo),
      band: { ...song.band, style: pick(before.style, song.band.style, online.style) },
    }),
    merged,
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
  if (now && latest && textOf(latest.track) !== mine.body) {
    withLink(store, id, { ...now, revision: written.value, agreed: merged, unsent: true })
    return written
  }
  const track = trackOfText(merged.body)
  if (track && latest)
    withSongTrack(
      store,
      id,
      (song) => ({
        ...track,
        tempo: pick(mine.tempo, song.tempo, merged.tempo),
        band: {
          ...latest.band,
          style: pick(mine.style, latest.band.style, merged.style),
        },
      }),
      latest.draft,
    )
  if (now) withLink(store, id, { ...now, revision: written.value, agreed: merged, unsent: false })
  return written
}

export async function openLink(
  port: ChordSharePort,
  store: PiecesStore,
  linkId: string,
): Promise<NetResult<string | null>> {
  const links = store.getState().chordTracks.links
  const kept = Object.keys(links).find((id) => links[id]?.id === linkId && songOf(store, id))
  const read = await port.read(linkId)
  if (!read.ok) return kept ? { ok: true, value: kept } : read
  if (!read.value) return { ok: true, value: kept ?? null }
  if (kept) {
    takeOnline(store, kept, read.value)
    return { ok: true, value: kept }
  }
  const state = store.getState()
  const track = trackOfText(read.value.body)
  if (selectChordTrackSongs(state).length >= MOST_CHORD_TRACKS || !track)
    return { ok: true, value: null }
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
  return { ok: true, value: id }
}
