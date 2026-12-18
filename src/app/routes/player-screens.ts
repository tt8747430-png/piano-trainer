export { isExerciseId } from '@/entities/exercise'
import { editableSongs, repertoire, type PiecesState, type Songs } from '@/entities/piece'
import { isTakeId, selectTake, type TakesState } from '@/entities/take'
import { editorTarget } from '@/pages/score-editor'

export const pieceIn = (songs: Songs, state: PiecesState, id: string) =>
  repertoire(songs, state.versions, editableSongs(songs)).piece(id)

export const editableIn = (songs: Songs, state: PiecesState, id: string) =>
  editorTarget(songs, state, id) !== undefined
export const takeIn = (state: TakesState, pieceId: string, takeId: string) =>
  isTakeId(takeId) && selectTake(state, takeId)?.pieceId === pieceId
export { ExampleEditorPage, ScoreEditorPage, TakePage } from '@/pages/score-editor'
export {
  ChromaticPlayerPage,
  ExercisePlayerPage,
  JamPlayerPage,
  PlayerPage,
  ProgressionPlayerPage,
  WalkPlayerPage,
} from '@/pages/player'
