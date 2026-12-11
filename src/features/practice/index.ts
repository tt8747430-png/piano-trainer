export {
  initialPractice,
  practiceReducer,
  practisedHands,
  type PracticeEvent,
  type PracticeState,
} from './practice-machine'
export { SONG_VERSIONS, type SongVersion } from './choice'
export { PRACTICE_MODES, waitsForNotes, type PracticeMode } from './practice-mode'
export { usePractice, type Practice } from './use-practice'
export { FULL_MIX, partGain, type Mix, type MixPart } from './mix'
export {
  allPlay,
  hiddenStaves,
  isSolo,
  isStavesParam,
  movedStaves,
  orderedStaves,
  noteStaff,
  readStaves,
  stavesParam,
  trackOf,
  withShown,
  withSolo,
  withTrack,
  withNextSound,
  soundOf,
  HALF_GAIN,
  type TrackSound,
  type PlayerStaves,
  type TrackChoice,
  type TrackId,
} from './staves'
export { isLoopParam, loopParam, loopTicks, readLoop, type BarRange, type LoopParam } from './loop'
export {
  beatGroupInBar,
  firstPlayedBar,
  writtenBarAt,
  writtenBarMarks,
  writtenBarOf,
} from './written-bar'
export {
  chordDiagram,
  chordSummary,
  DIAGRAM_KEYS,
  diagramChord,
  type DiagramChord,
  type DiagramInversions,
} from './chord-diagram'
export {
  beatAt,
  beatCells,
  beatGroupFrom,
  playedBeatCells,
  type BeatCell,
  type CellBar,
  type PlayedBeat,
} from './beats'
export { useBeat } from './use-beat'

export { arrangePiece, defaultPattern, isSingleStaff, ownChoice, simplifies } from './arrange-piece'
export type { PracticeChoice } from './choice'
export { diagramMarks, keysRange, pedalKeys, playerRange, practiceMarks, songRange } from './marks'
export { spellPitchClass } from './note-names'
export { arrangeWalk, WALK, type WalkChoice } from './walk'
export { arrangeChromatic, walkOpening } from './chromatic'
export { arrangeExercise } from './exercise'
export {
  chordsParam,
  CHROMATIC,
  CHROMATIC_DIRECTIONS,
  readChords,
  type ChromaticChoice,
  type ChromaticChords,
  type ChromaticDirection,
} from './chromatic-choice'
export { arrangeProgression } from './progression'
export { PROGRESSION, type ProgressionChoice } from './progression-choice'
export { walkingFit } from './walking'
