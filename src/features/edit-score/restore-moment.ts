import {
  sameMusic,
  withMoment,
  type HistoryStore,
  type Moment,
  type PieceMusic,
  type PiecesState,
  type PiecesStore,
  type Songs,
} from '@/entities/piece'
import { omit } from '@/shared/lib'
import { editorTarget, savedMusic, savingTo } from './model/editor-target'
import { saveMusic } from './save-music'

interface Restored {
  readonly undo: () => void
  readonly changes: (changed: () => void) => () => void
}

const keptFor = <Value>(
  all: Readonly<Record<string, Value>>,
  key: string,
  was: Value | undefined,
): Readonly<Record<string, Value>> =>
  was === undefined ? omit(all, [key]) : { ...all, [key]: was }

export function restoreMoment(
  { songs, pieces, history }: { songs: Songs; pieces: PiecesStore; history: HistoryStore },
  key: string,
  moment: Moment,
  at: number,
): Restored | null {
  const target = editorTarget(songs, pieces.getState(), key)
  if (!target || target.kind === 'original' || target.kind === 'example') return null
  const { versions, versionBasePrints } = pieces.getState()
  const moments = history.getState().moments[key]
  const now = (state: PiecesState): PieceMusic | undefined => savedMusic(songs, state, target)
  saveMusic(pieces, savingTo(target), moment.music)
  const restored = now(pieces.getState())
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
  return {
    undo: () => {
      if (target.kind === 'song') target.editing.saveMusic(key, target.music)
      else
        pieces.setState((state) => ({
          versions: keptFor(state.versions, key, versions[key]),
          versionBasePrints: keptFor(state.versionBasePrints ?? {}, key, versionBasePrints?.[key]),
        }))
      history.setState((state) => ({ moments: keptFor(state.moments, key, moments) }))
    },
    changes: (changed) =>
      pieces.subscribe((state) => {
        const music = now(state)
        if (!music || !restored || !sameMusic(music, restored)) changed()
      }),
  }
}
