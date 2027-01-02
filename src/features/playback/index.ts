export {
  initialPractice,
  practiceReducer,
  askedOf,
  practisedBy,
  practisedHands,
  type Practised,
  tappedBy,
  type PracticeState,
} from './practice-machine'
export {
  followsPlayer,
  PRACTICE_MODES,
  tapsRhythm,
  waitsForNotes,
  type PracticeMode,
} from './practice-mode'
export { TAP_CLOSE, TAP_ON_TIME, type TapVerdict } from './rhythm-judge'
export { useRhythmKeys } from './use-rhythm-keys'
export { rhythmMarks, TAP_MARK, type RhythmRun } from './rhythm-taps'
export { usePractice, type PlayedPlace, type Practice } from './use-practice'
export { mixGain, mixPan, soundMix, type Mix } from './mix'
export {
  allPlay,
  hiddenStaves,
  isSolo,
  isStavesParam,
  readStaves,
  stavesParam,
  trackOf,
  voiceTrack,
  withShown,
  withSolo,
  withTrack,
  withMute,
  type PlayerStaves,
  type TrackId,
} from './staves'
export { isCleanPass, speedUp } from './speed'
export { isLoopParam, loopParam, loopTicks, readLoop, type BarRange, type LoopParam } from './loop'
export {
  beatGroupInBar,
  firstPlayedBar,
  writtenBarAt,
  writtenBarMarks,
  printedBars,
  writtenBarOf,
} from './written-bar'
export { beatGroupAtTick, writtenTicks } from './written-place'
export { chordSummary, diagramChord, type DiagramChord } from './chord-diagram'
export { beatCells, beatGroupFrom, playedBeatCells, type CellBar, type PlayedBeat } from './beats'
export { useBeat } from './use-beat'

export { diagramMarks, learnersMusic, pedalKeys, practiceMarks, songRange } from './marks'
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

export {
  chordShown,
  firstChordShown,
  rowRange,
  hasFingers,
  scaleShown,
  voicingShown,
  withFingers,
} from './model/marks'
export { useShownKeys } from './model/use-shown-keys'
export { intervalExample, writesInterval } from './model/interval-example'
export { IntervalCard } from './ui/IntervalCard'
export { progressionRow, symbolsRow, type RowChord } from './model/chord-row'
export { scaleExample } from './model/scale-example'
export {
  intervalHeard,
  leadLine,
  LINE_TEMPO,
  lineSounds,
  ROW_TEMPO,
  rowOnsets,
  rowSounds,
  RUN_TEMPO,
  scaleSounds,
  STAFF_TEMPO,
  writtenLine,
} from './model/example-sounds'
export { ProgressionFunctions } from './ui/ProgressionFunctions'
export { ProgressionStaff } from './ui/ProgressionStaff'
export { useProgression } from './ui/use-progression'
export { ScaleExample } from './ui/ScaleExample'
export { VoicingsExample } from './ui/VoicingsExample'
export { ScaleChordGrid } from './ui/ScaleChordGrid'
export { voicedUnder } from './model/under-melody'
export { chordsMusic } from './model/chords-music'
export { WrittenMusic } from './ui/WrittenMusic'
export { useStruckTick } from './model/use-struck-tick'
export { useFoldKeys } from './model/use-fold-keys'
export { useLaptopKeysPx } from './ui/use-laptop-keys-px'
export { TypingSwitch } from './ui/TypingSwitch'
export { Piano } from './ui/Piano'
export { PianoBarButton, PianoButton, PianoSettings } from './ui/PianoSettings'

export { type LiveGraph } from './live-graph'
export { withLiveTempo } from './live-places'

export { useLiveTempo, type LiveTempoControls } from './use-live-tempo'
export { keepTempo } from './keep-tempo'
export { ALL_NOTES_OFF_KEYS, useAllNotesOff } from './use-all-notes-off'
export { useHeldKeys, useKeysDown } from './use-held-keys'
export { useMidiKeyDown } from './use-midi-key-down'
export { useMidiChord } from './use-midi-chord'
export { useChordsPlayedIn } from './use-chords-played-in'
export { useChordInHand } from './use-chord-in-hand'
export { isHandful } from './model/handful'
export { ChordsPlayedIn } from './ui/ChordsPlayedIn'
export { ConnectPiano } from './ui/ConnectPiano'
export { AgainFromKeys } from './ui/AgainFromKeys'
export { useMidiStroke } from './use-midi-stroke'
export { useMidiCommands, useMidiLearn } from './use-midi-commands'
export { useMidiSync } from './use-midi-sync'
export { useMidiSummary } from './use-midi-summary'
export { BluetoothSteps } from './ui/BluetoothSteps'
export { MidiButton } from './ui/MidiButton'
export { MidiSettings } from './ui/MidiSettings'

export { MicrophoneRow } from './ui/MicrophoneRow'
export { useMicrophone, type MicrophoneInput } from './use-microphone'
export { useMicrophoneChords } from './use-microphone-chords'
export { useMicrophoneNotes } from './use-microphone-notes'
export { heardAs } from './heard-as'
export { useMidiDevices } from './use-midi-devices'
export { useMidiInput } from './use-midi-input'
export { isMidiConnected, useMidiConnection } from './use-midi-connection'
export { setKeyboard } from './set-keyboard'
export { useDrawnPiano } from './model/use-drawn-piano'
export { setLatency, setMidi } from './set-midi'
export { patternSample, type PatternSample } from './model/pattern-sample'
export { usePatternSample, useSampleNote, useUnkeptPatternSample } from './model/use-pattern-sample'
export { useScoreTracks, voicesByStaff, type ScoreTrack } from './model/score-tracks'
