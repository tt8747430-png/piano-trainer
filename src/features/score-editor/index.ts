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
export {
  isHandLayer,
  layerStaff,
  lyricsLayer,
  musicToSave,
  readDraft,
  singleStaffOf,
  staffLayer,
  writeDraft,
  type Draft,
  type DraftBar,
  type DraftHeading,
  type DraftNote,
  type DraftSection,
  type DraftStaff,
  type Layer,
  type NoteLayer,
} from './model/draft'
export { placesIn, selectionSpan, tapsIn } from './model/caret-moves'
export { GRID_STEPS, GRID_VALUES } from './model/grid'
export { chosenBars, linesScope, MOST_BARS } from './model/form-edits'
export {
  barLength,
  draftPickup,
  emptyTrailingBars,
  hasRepeats,
  linesIn,
  startsLine,
} from './model/bars'
export {
  SELECT_FILTERS,
  MARK_FILTERS,
  EDIT_MODES,
  INSERT_SCOPES,
  type InsertScope,
  type BarEdit,
  type CaretMove,
  type ClipEdit,
  type EditMode,
  type GraceKind,
  type EditorAction,
  type EditorState,
} from './model/state'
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
  notesAt,
  rotatable,
  notesOf,
  startNear,
} from './model/notes'
export { meterBar, sameKind, type TimeChoice } from './model/meters'
export { createEditorStore, type EditorStore } from './model/store'
export { takeParts, type TakeInto } from './model/take-edits'
export {
  barAt,
  barsOf,
  chordAt,
  chordWrittenAt,
  keyAt,
  meterAt,
  sectionKey,
  sectionMeter,
  totalTicks,
  type PlacedBar,
} from './model/timeline'
export {
  NOTE_VALUES,
  takesDot,
  takesTuplet,
  tupletChosen,
  TUPLET_WORDS,
  valueOf,
  DOT_COUNTS,
  type ChosenValue,
  type Dots,
} from './model/values'
export { chosenNotes, fingeredAt, shownValue, spellNotes } from './model/chosen'
export { chordToLook, chordToRename, chordToRespell } from './model/form-edits'
export {
  canMergePedalLines,
  hasMark,
  hasPedal,
  hasPedalLevel,
  type MarkChoice,
  type TextStyle,
} from './model/marks'
export {
  hideable,
  isHidden,
  markPlacement,
  nudgeable,
  offsetOf,
  tieEndKey,
  markShiftOf,
  moveMark,
  movesAlong,
  sameMark,
  stretches,
  stretchMark,
  type MarkEnd,
  type MarkRef,
} from './model/mark-edits'
export {
  movedSyllable,
  singsHere,
  sungAt,
  sungFrom,
  sungNear,
  setVerseText,
  syllableAt,
  verseCount,
  verseText,
} from './model/lyrics'
export { lineDrawn, type Line } from './model/lines'
export { beamedAs, beamMarked, flaggedAs, headOf, flippable, type NoteFlag } from './model/stems'
export { passesLimited, playedOnPass } from './model/passes'
export { canScale, type DurationScale } from './model/scale'
export { canExplode, canImplode } from './model/explode'
export { canFillSlashes } from './model/slashes'
export { canRealizeChords } from './model/realize'
export { canRemoveTime } from './model/remove-time'
export { canExchangeVoices, canSwapHands, createdVoice } from './model/voices'
export { transpose, type TransposeApplies } from './model/settings'
export { firstLine } from './model/first-line'
export { draftChanges, recordMoment, type DraftChanges } from './model/moments'
export { ACCOMPANY_SCOPES, scopeSpan, type AccompanyScope } from './model/accompany'
export { canNameChords } from './model/named-chords'
export { canResetPositions } from './model/reset-positions'
export { canEditOssia, type OssiaEdit } from './model/ossia'
export { undoSteps, type UndoStep } from './model/history'
