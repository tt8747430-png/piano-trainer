import {
  catalogChanges,
  songMusic,
  withMoment,
  type HistoryStore,
  type Moment,
  type PiecesStore,
  type Songs,
} from '@/entities/piece'

export function restoreMoment(
  { songs, pieces, history }: { songs: Songs; pieces: PiecesStore; history: HistoryStore },
  key: string,
  moment: Moment,
  at: number,
): () => void {
  const editing = songs.editing(key)
  const before = {
    music: songMusic(songs, key),
    versions: pieces.getState().versions,
    moments: history.getState().moments[key],
  }
  if (editing) editing.saveMusic(key, moment.music)
  else {
    const changes = catalogChanges(key, moment.music)
    if (changes) pieces.setState((state) => ({ versions: { ...state.versions, [key]: changes } }))
  }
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
    if (editing && before.music) editing.saveMusic(key, before.music)
    else pieces.setState({ versions: before.versions })
    history.setState((state) => ({
      moments: { ...state.moments, ...(before.moments ? { [key]: before.moments } : {}) },
    }))
  }
}
