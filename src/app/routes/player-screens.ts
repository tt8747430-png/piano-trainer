export { isExerciseId } from '@/entities/exercise'
import { repertoire, type PiecesState } from '@/entities/piece'
import { isTakeId, selectTake, type TakesState } from '@/entities/take'
import { editorTarget } from '@/pages/score-editor'

export const pieceIn = (state: PiecesState, id: string) => repertoire(state).piece(id)

export const editableIn = (state: PiecesState, id: string) => editorTarget(state, id) !== undefined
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
