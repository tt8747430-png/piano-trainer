export { movedLayout } from './model/moved-layout'
export { shownRows, topStaff } from './model/rows'
export { clefAt, movedClef } from './model/clefs'
export { moveSection } from './model/sections'
export {
  BARLINE_CHOICES,
  barNumber,
  numberChanged,
  stretchedEnding,
  JUMP_CHOICES,
  REPEAT_BAR_CHOICES,
  type BarMarkChoice,
} from './model/bar-marks'
export {
  canPasteArticulations,
  canPasteIntoVoice,
  canPasteScaled,
  canSwapClip,
  copyTarget,
  whyNoPaste,
} from './model/clip-edits'
export { chordSuggestions, movedChord, movesChordAlone } from './model/chords'
export { placesIn, selectionSpan, tapsIn } from './model/caret-moves'
export { noteRows, selectedStaves } from './model/chord-note'
export { GRID_STEPS, GRID_VALUES } from './model/grid'
export {
  chosenBars,
  systemBreaksScope,
  MOST_BARS,
  chordToLook,
  chordToRename,
  chordToRespell,
} from './model/form-edits'
export {
  barLength,
  draftPickup,
  emptyTrailingBars,
  hasRepeats,
  systemBreaksIn,
  startsSystem,
} from './model/bars'
export {
  SELECT_FILTERS,
  MARK_FILTERS,
  LEFT_OUT_FILTERS,
  INSERT_SCOPES,
  type BarEdit,
  type CaretMove,
  type EditMode,
  type GraceKind,
  type EditorAction,
  type EditorState,
} from './model/state'
export type { MovementEdit } from './model/movements'
export {
  canTie,
  carriesAccidental,
  carriesQuarterTone,
  carriesMicrotone,
  carriesNaturalSign,
  carriesAccidentals,
  canSplit,
  canMeetNext,
  type NaturalSign,
  type PitchMap,
  type ScaleOf,
  notesAt,
  rotatable,
  notesOf,
  startNear,
} from './model/notes'
export { meterBar } from './model/meters'
export { tempoChangeAt, type TempoFlag } from './model/bar-changes'
export { createEditorStore, type EditorStore } from './model/store'
export { overdubVoice, takeParts, type TakeInto } from './model/take-edits'
export {
  takesDot,
  takesTuplet,
  tupletChosen,
  TUPLET_WORDS,
  valueOf,
  DOT_COUNTS,
  type ChosenValue,
} from './model/values'
export {
  chosenNotes,
  chosenTick,
  fingeredAt,
  shownValue,
  spellNotes,
  spellNotesAcross,
} from './model/chosen'
export {
  canMergePedalLines,
  canSplitPedalLines,
  hasMark,
  hasPedal,
  hasPedalLevel,
  type MarkChoice,
  characterFlagsOf,
  type TextFlag,
} from './model/marks'
export {
  hideable,
  isHidden,
  markPlacement,
  nudgeable,
  markOffsetOf,
  movedLocally,
  tieEndKey,
  type MoveScope,
  moveMark,
  movesAlong,
  sameMark,
  stretches,
  stretchMark,
  type MarkEnd,
  type MarkRef,
} from './model/mark-edits'
export {
  caretLine,
  movedSyllable,
  singsHere,
  sungAt,
  sungFrom,
  sungNear,
  syllableAt,
  verseCount,
  verseText,
} from './model/lyrics'
export { lineDrawn, type Line } from './model/lines'
export {
  beamedAs,
  beamMarked,
  flagApplies,
  flaggedAs,
  headOf,
  flippable,
  type NoteFlag,
} from './model/stems'
export { chosenSpans, spanFlagApplies, spanFlaggedAs } from './model/span-flags'
export { SPAN_FLAGS, type SpanFlag } from './model/spans'
export { passesLimited, playedOnPass } from './model/passes'
export { canScale } from './model/scale'
export { canExplode, canImplode } from './model/explode'
export { canFillSlashes } from './model/slashes'
export { canRealizeChords } from './model/realize'
export { canRemoveTime } from './model/remove-time'

export { transpose } from './model/settings'
export { firstLine } from './model/first-line'
export { draftChanges, recordMoment } from './model/moments'
export { ACCOMPANY_SCOPES, scopeSpan, type AccompanyScope } from './model/accompany'
export { canNameChords } from './model/named-chords'
export { canResetPositions } from './model/reset-positions'
export { canEditOssia, type OssiaEdit } from './model/ossia'
export { undoSteps } from './model/history'

export {
  chartStart,
  makeSong,
  PIANO_ONLY,
  START_BARS,
  START_TEMPO,
  transpositionOf,
  INSTRUMENT_IDS,
  lowerClefOf,
  instrumentInfo,
  type ScoreStaves,
  type InstrumentId,
} from './make-song'
export { resetVersion } from './reset-version'
export { saveMusic, type MusicTarget } from './save-music'
export { offsetRecording } from './offset-recording'
export { useCreateBuiltInSong } from './create-built-in-song'
export { restoreMoment } from './restore-moment'
export { setNewLayout } from './set-new-layout'
export { type ContentDraft, type Unreadable } from './model/use-content-draft'
export { useAddLesson } from './model/use-add-lesson'
export { useCourseDraft } from './model/use-course-draft'
export { useCourseOrderDraft } from './model/use-course-order-draft'
export { useCreateProgression } from './model/use-create-progression'
export { useJourneyDraft } from './model/use-journey-draft'
export { useLessonDraft } from './model/use-lesson-draft'
export { useCollectionSongDraft } from './model/use-collection-song-draft'
export { draftWithMusic, useOriginalDraft } from './model/use-original-draft'
export { useProgressionDraft } from './model/use-progression-draft'
export { DraftActions, DraftPublishing, DraftSaid, DraftStatus, PublishWord } from './ui/DraftBar'
export { useDraftActs, type DraftAct } from './ui/use-draft-acts'
export { useContentRemoval } from './model/use-content-removal'
export { VersionsDialog } from './ui/VersionsDialog'
export {
  addMusicVersion,
  addSongVersion,
  deleteSongVersion,
  renameSongVersion,
  setDefaultSongVersion,
} from './song-versions'
export type { Along } from './model/recorder'
export { useRecorder, type RecorderProgressSource, type RecorderStage } from './use-recorder'
export { RecordingChoices } from './ui/RecordingChoices'
export { tuneFrom } from './model/tune'
export { lineEnds, markPlaced, marksForField, markTick } from './model/mark-place'
export {
  dynamicCode,
  hairpinAt,
  HOLD_CODES,
  holdsCode,
  octaveCode,
  ORNAMENT_CODES,
  ornamentsCode,
  techniquesCode,
  TRILL_CODES,
} from './model/mark-codes'
export { setRecorderClick, setRecorderCountIn } from './set-recorder-click'
export { DraftGate } from './ui/DraftGate'
export { NewCourseSheet } from './ui/NewCourseSheet'
export { VOICE_PAIRS, type VoicePair } from './model/voices'
export { chosenVelocity } from './model/velocity'
export { canDivide, DIVISIONS_MOST } from './model/instruments'
