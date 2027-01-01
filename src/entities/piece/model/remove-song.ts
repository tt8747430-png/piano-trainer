import { isMovementOf } from './flows'
import { MOST_RECENT_TRACKS } from './chord-tracks'
import type { PiecesState, PiecesStore } from './store'

type BySong<T> = Readonly<Record<string, T>>
type Change = <T>(now: BySong<T>, before: BySong<T>) => BySong<T>

function keptBySong(now: PiecesState, before: PiecesState, change: Change) {
  const changeIfAny = <T>(field: BySong<T> | undefined, was: BySong<T> | undefined) =>
    field || was ? change(field ?? {}, was ?? {}) : undefined
  const liveTempo = changeIfAny(now.liveTempo, before.liveTempo)
  const comments = changeIfAny(now.comments, before.comments)
  const ignoredIssues = changeIfAny(now.ignoredIssues, before.ignoredIssues)
  return {
    annotations: change(now.annotations, before.annotations),
    recordingOffsets: change(now.recordingOffsets, before.recordingOffsets),
    songVersions: change(now.songVersions, before.songVersions),
    ...(liveTempo ? { liveTempo } : {}),
    ...(comments ? { comments } : {}),
    ...(ignoredIssues ? { ignoredIssues } : {}),
  }
}

export function removeSong(store: PiecesStore, id: string): (() => void) | null {
  const before = store.getState()
  const at = before.songs.findIndex((song) => song.id === id)
  const song = before.songs[at]
  if (!song) return null
  const entries = <T>(kept: BySong<T>, ofSong: boolean) =>
    Object.fromEntries(Object.entries(kept).filter(([key]) => isMovementOf(key, id) === ofSong))
  const without: Change = (now) => entries(now, false)
  const putBack: Change = (now, was) => ({ ...entries(was, true), ...now })
  const opened = before.chordTracks.recent.indexOf(id)
  store.setState({
    ...keptBySong(before, before, without),
    songs: before.songs.toSpliced(at, 1),
    chordTracks: {
      ...before.chordTracks,
      drafts: without(before.chordTracks.drafts, {}),
      links: without(before.chordTracks.links, {}),
      recent: before.chordTracks.recent.filter((each) => each !== id),
    },
  })
  return () => {
    const now = store.getState()
    if (now.songs.some((each) => each.id === id)) return
    const { drafts, links, recent } = now.chordTracks
    store.setState({
      ...keptBySong(now, before, putBack),
      songs: now.songs.toSpliced(Math.min(at, now.songs.length), 0, song),
      chordTracks: {
        ...now.chordTracks,
        drafts: putBack(drafts, before.chordTracks.drafts),
        links: putBack(links, before.chordTracks.links),
        recent: opened < 0 ? recent : recent.toSpliced(opened, 0, id).slice(0, MOST_RECENT_TRACKS),
      },
    })
  }
}
