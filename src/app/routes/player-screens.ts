export { isExerciseId } from '@/entities/exercise'
import { repertoire, type PiecesState, type Songs } from '@/entities/piece'
import { isTakeId, selectTake, type TakesState } from '@/entities/take'
import { editorTarget } from '@/features/edit-score'

export const pieceIn = (songs: Songs, state: PiecesState, id: string) =>
  repertoire(songs, state.versions).piece(id)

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
  MelodiesByEarPage,
  SightReadingPage,
  WalkPlayerPage,
} from '@/pages/player'
