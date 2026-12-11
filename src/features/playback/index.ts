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
export { clickVoice } from './metronome-engine'
export { useMetronome, type Metronome } from './use-metronome'
export { BeatSquares } from './ui/BeatSquares'
export { useTapTempo } from './use-tap-tempo'
export { chordShown, firstChordShown, scaleShown, voicedShown } from './model/marks'
export { useShownKeys } from './model/use-shown-keys'
export { intervalExample, intervalRoot, writesInterval } from './model/interval-example'
export { IntervalCard } from './ui/IntervalCard'
export { NotesExample } from './ui/NotesExample'
export { progressionRow, rowMoves, symbolsRow } from './model/chord-row'
export { ChordRow, RowPlay, RowPlayLine, RowRoles, RowStaff } from './ui/ChordRow'
export { ScaleExample } from './ui/ScaleExample'
export { VoicingsExample } from './ui/VoicingsExample'
export { ScaleChordGrid } from './ui/ScaleChordGrid'
export { voicedUnder } from './model/under-melody'
export { TappableStaff } from './ui/TappableStaff'
export { chordsMusic } from './model/chords-music'
export { useFoldKeys, type KeysScreen } from './model/use-fold-keys'
export { PinnedKeyboard } from './ui/PinnedKeyboard'
export { TypingSwitch } from './ui/TypingSwitch'
export { LiveKeyboard } from './ui/LiveKeyboard'
export { ExampleKeys } from './ui/ExampleKeys'
export {
  PianoKeysChoices,
  PianoKeysPopover,
  PianoSheet,
  type PianoKeysShown,
  type PianoShown,
} from './ui/PianoSheet'
export { liveBeatsOf, startTapping, tapAt, type LiveTap, type Tapping } from './live-beats'
export { liveGraphOf, type LiveGraph } from './live-graph'
export { setLiveTempo, setLiveTempoOptions, switchLiveTempo } from './set-live-tempo'
export { useLiveTempo, type LiveTempoControls } from './use-live-tempo'
export { keepTempo } from './keep-tempo'
export { ALL_NOTES_OFF_KEYS, useAllNotesOff } from './use-all-notes-off'
export { useHeldKeys, useKeysDown } from './use-held-keys'
export { useMidiKeyDown } from './use-midi-key-down'
export { useMidiCommands, useMidiLearn } from './use-midi-commands'
export { useMidiSync } from './use-midi-sync'
export { useMidiSummary } from './use-midi-summary'
export { BluetoothSteps } from './ui/BluetoothSteps'
export { MidiButton } from './ui/MidiButton'
export { MidiAccessNotice } from './ui/MidiAccessNotice'
export { MidiControl } from './ui/MidiControl'
export { MidiDeviceList } from './ui/MidiDeviceList'
export { MidiKeyboardRows } from './ui/MidiKeyboardRows'
export { useMidiDevices } from './use-midi-devices'
export { isMidiConnected, useMidiConnection } from './use-midi-connection'
