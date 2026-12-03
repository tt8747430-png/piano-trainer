import {
  isOwnSongId,
  withMoment,
  type HistoryStore,
  type Moment,
  type PiecesStore,
} from '@/entities/piece'
import { saveMusic } from './save-music'

/**
 * A saved moment brought back (the boards' HISTVIEW Restore this version): its music becomes the
 * song's (an own song's, else the learner's version of a catalog piece), and the moment comes first
 * in its history, named for the time it restored. What stood before is returned, for Undo.
 */
export function restoreMoment(
  pieces: PiecesStore,
  history: HistoryStore,
  key: string,
  moment: Moment,
  at: number,
): () => void {
  const before = { pieces: pieces.getState(), moments: history.getState().moments[key] }
  if (isOwnSongId(key)) saveMusic(pieces, { kind: 'song', id: key }, moment.music)
  else pieces.setState((state) => ({ versions: { ...state.versions, [key]: moment.music } }))
  history.setState((state) => ({
    moments: {
      ...state.moments,
      [key]: withMoment(state.moments[key] ?? [], {
        at,
        music: moment.music,
        added: 0,
        removed: 0,
        bars: moment.bars,
        restored: moment.at,
      }),
    },
  }))
  return () => {
    pieces.setState({ songs: before.pieces.songs, versions: before.pieces.versions })
    history.setState((state) => ({
      moments: { ...state.moments, ...(before.moments ? { [key]: before.moments } : {}) },
    }))
  }
}
