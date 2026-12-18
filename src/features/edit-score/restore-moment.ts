import {
  isPersonalSongId,
  withMoment,
  type HistoryStore,
  type Moment,
  type PiecesStore,
} from '@/entities/piece'
import { saveMusic } from './save-music'

export function restoreMoment(
  pieces: PiecesStore,
  history: HistoryStore,
  key: string,
  moment: Moment,
  at: number,
): () => void {
  const before = { pieces: pieces.getState(), moments: history.getState().moments[key] }
  if (isPersonalSongId(key)) saveMusic(pieces, { kind: 'song', id: key }, moment.music)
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
