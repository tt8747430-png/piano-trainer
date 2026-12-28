export {
  initialPractice,
  practiceReducer,
  practisedHands,
  tappedBy,
  type PracticeState,
} from './practice-machine'
export {
  followsClock,
  PRACTICE_MODES,
  tapsRhythm,
  waitsForNotes,
  type PracticeMode,
} from './practice-mode'
export {
  judgeTaps,
  TAP_CLOSE,
  TAP_ON_TIME,
  type JudgedOnset,
  type RhythmJudgement,
  type TapVerdict,
} from './rhythm-judge'
export { isRhythmKey, useRhythmKeys } from './use-rhythm-keys'
export { rhythmMarks, type RhythmOnset, type RhythmRun } from './rhythm-taps'
export { usePractice, type Practice } from './use-practice'
export { type Mix } from './mix'
export {
  allPlay,
  hiddenStaves,
  isSolo,
  isStavesParam,
  readStaves,
  stavesParam,
  trackOf,
  withShown,
  withSolo,
  withTrack,
  withMute,
  type PlayerStaves,
  type TrackId,
} from './staves'
export { isLoopParam, loopParam, loopTicks, readLoop, type BarRange, type LoopParam } from './loop'
export {
  beatGroupInBar,
  firstPlayedBar,
  writtenBarAt,
  writtenBarMarks,
  printedBars,
  writtenBarOf,
} from './written-bar'
export { chordSummary, diagramChord, type DiagramChord } from './chord-diagram'
export { beatCells, beatGroupFrom, playedBeatCells, type CellBar, type PlayedBeat } from './beats'
export { useBeat } from './use-beat'

export { diagramMarks, keysRange, pedalKeys, practiceMarks, songRange } from './marks'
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

export { chordShown, firstChordShown, scaleShown, voicingShown } from './model/marks'
export { useShownKeys } from './model/use-shown-keys'
export { intervalExample, writesInterval } from './model/interval-example'
export { IntervalCard } from './ui/IntervalCard'
export { NotesExample } from './ui/NotesExample'
export { progressionRow, symbolsRow, type RowChord } from './model/chord-row'
export { scaleExample } from './model/scale-example'
export {
  intervalHeard,
  leadLine,
  lineSounds,
  ROW_TEMPO,
  rowSounds,
  scaleSounds,
} from './model/example-sounds'
export {
  PlayableProgression,
  ProgressionPlayButton,
  ProgressionPlayRow,
  ProgressionFunctions,
  ProgressionStaff,
} from './ui/PlayableProgression'
export { ScaleExample } from './ui/ScaleExample'
export { VoicingsExample } from './ui/VoicingsExample'
export { ScaleChordGrid } from './ui/ScaleChordGrid'
export { voicedUnder } from './model/under-melody'
export { TappableStaff } from './ui/TappableStaff'
export { chordsMusic } from './model/chords-music'
export { staffLines } from './model/staff-lines'
export { TappableLines } from './ui/TappableLines'
export { useFoldKeys, type KeysScreen } from './model/use-fold-keys'
export { ScreenKeyboard } from './ui/ScreenKeyboard'
export { useLaptopKeysPx } from './ui/use-laptop-keys-px'
export { TypingSwitch } from './ui/TypingSwitch'
export { LiveHands } from './ui/LiveHands'
export { LiveKeyboard } from './ui/LiveKeyboard'
export { ExampleKeyboard } from './ui/ExampleKeyboard'
export { KeyboardSettings, PianoKeysSettings, type PianoKeysShown } from './ui/KeyboardSettings'

export { type LiveGraph } from './live-graph'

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
export { ConnectMidiPiano } from './ui/ConnectMidiPiano'
export { MidiAccessNotice } from './ui/MidiAccessNotice'

export { MidiSettingsRows } from './ui/MidiSettingsRows'
export { MicrophoneRow } from './ui/MicrophoneRow'
export type { MicrophoneInput } from './use-microphone'
export { useMicrophoneChords } from './use-microphone-chords'
export { useMicrophoneNotes } from './use-microphone-notes'
export { heardAs } from './heard-as'
export { useMidiDevices } from './use-midi-devices'
export { isMidiConnected, useMidiConnection } from './use-midi-connection'
export { setKeyboard } from './set-keyboard'
export { setLatency, setMidi } from './set-midi'
export { patternSample, type PatternSample } from './model/pattern-sample'
export { usePatternSample } from './model/use-pattern-sample'
export { useScoreTracks, voicesByStaff, type ScoreTrack } from './model/score-tracks'
export { voiceTrack, type VoiceTrackId } from './staves'
