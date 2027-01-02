import type { PlacedNote } from '@piano/music/arrangement'
import { sameValue } from '@/shared/lib'
import { chosenLine, lineWorded } from './line-words'
import {
  HEADER_FIELDS,
  formatKindOf,
  formatOf,
  savedLayout,
  savedNotation,
  savedPlayback,
  withCustomLayout,
  withLayoutFormat,
  songTitle,
  withEndText,
  withHeaderLine,
  isHandLayer,
  type Draft,
  type DraftSpan,
  type Layer,
  type NoteLayer,
  barAt,
  barsOf,
  keyAt,
  totalTicks,
  closedScore,
  pianoReduction,
  openedScore,
  hasOwnStaves,
} from '@/entities/piece'
import { nameChords } from './named-chords'
import {
  addEndings,
  endingAt,
  endingBars,
  markBars,
  numberBar,
  setEnding,
  setRehearsal,
  moveSystem,
  spaceNotes,
  stretchedEnding,
} from './bar-marks'
import { movedClef, setClefIn } from './clefs'
import { shownRows, staffLeftFor } from './rows'
import { addExtraStaff, extraLayer, onStandingStaff, removeExtraStaves } from './extra-staves'
import { scaledAbout, scaleNotes } from './scale'
import { barsSpan } from './timeline'
import { chordSpan, explodeNotes, implodeNotes, movedToStaff, staffBeside } from './explode'
import { isGridStep, movedByGrid, nextGrid, requantized } from './grid'
import {
  chosenNotes,
  beatSpan,
  chosenSpan,
  markAlone,
  chosenTick,
  fingerPlace,
  entering,
  isEntering,
  markSpan,
  shownValue,
  spellSpan,
  takenAway,
  spellNotes,
} from './chosen'
import { versesMoved } from './lyric-verses'
import { moveCaret, placeCaret, placed, selectionSpan, stepOf, insertPlace } from './caret-moves'
import { clipEdited, copiedTo, repeated } from './clip-edits'
import {
  moveOf,
  noteRef,
  REST,
  isSingleStaff,
  singleStaff,
  isPedalMark,
  staffPlace,
  ticksOf,
  savedTextStyles,
} from '@piano/music/notation'
import {
  chordNoteStep,
  reachStaff,
  noteRows,
  selectedStaves,
  spanStaves,
  staffStep,
  voiceStep,
} from './chord-note'
import { deleteChord, movedChord } from './chords'
import { beatUnit, midi, NO_OFFSET, PIANO, tempoTermOf, type Midi, type Tick } from '@piano/music'
import { withFermatasEverywhere } from './fermatas'
import { printedRestAt } from './printed-rest'
import { movedLayout } from './moved-layout'
import {
  barsInserted,
  barsBy,
  barsEdited,
  barsResized,
  barsRested,
  chordLooked,
  chordRenamed,
  chordRespelt,
  chordSet,
  chosenBars,
} from './form-edits'
import { lockedSystems, systemEndMoved } from './bars'
import { hasFixedBars, openFormat, openLook } from './open-layout'
import { fillSlashes } from './slashes'
import { realizeChords } from './realize'
import { timeRemoved } from './remove-time'
import { asOneStep, commit, dragBase, undone, undoneTo } from './history'
import { withLinkedDynamics } from './linked-dynamics'
import { withSlursOnNotes } from './slurs-on-notes'
import { withStandingBarSigns } from './standing-bar-signs'
import { withStandingRatios } from './standing-ratios'
import { caretReached, caretStaves, makesOwnRoom, sharedOut } from './caret-staves'
import { keyPlayed, keyWaiting, STRUCK_TOGETHER_MS } from './keys-played'
import {
  createdVoice,
  eachVoiceEdited,
  editedInVoices,
  editsAVoice,
  changedVoice,
  exchangeVoices,
  nextVoice,
  swapHands,
} from './voices'
import { positionsReset } from './reset-positions'
import { editOssia } from './ossia'
import { growFrom, GROWING_LINES, lineDrawn, lineOver, lineSpan, noteLineLook } from './lines'
import { curvesToggled, noteLineAcross, slurAcross } from './slurs-across'
import { tiesAcross } from './ties-across'
import { dynamicsWritten } from './typed-dynamics'
import { spanFlagApplies, spanFlaggedAs, spansFlagged } from './span-flags'
import {
  caretLine,
  chorusAt,
  chorusToggled,
  movedSyllable,
  setSyllable,
  setVerseText,
  singsHere,
  chorusTurnsOn,
} from './lyrics'
import {
  clearArticulations,
  markNotes,
  markTurnsOn,
  mergePedalLines,
  splitPedalLines,
  setFigures,
  setText,
  toggleTextBox,
  toggleTextSystem,
  toggleTextFlag,
  toggleCharacterFlag,
  setParagraphStyle,
  toggleNumeral,
  toggleNashville,
  hideRests,
  restsTurnHidden,
} from './marks'
import {
  copyMark,
  lineEndLayer,
  lineEndOf,
  markSided,
  markAnchor,
  marksLike,
  marksAt,
  marksIn,
  intensityStepped,
  markStep,
  moveMark,
  placeNear,
  sameMark,
  stretchMark,
  nudgeable,
  nudged,
  positionReset,
  positionResetEverywhere,
  movedInAllLayouts,
  moveIn,
  markOffsetOf,
  placedMark,
  arched,
  slurEndMoved,
  tieEndRaised,
  beamEndRaised,
  stemLengthened,
  tupletSided,
  markSetToggled,
  unmark,
  type MarkRef,
  tiedMidi,
  isMarkIn,
} from './mark-edits'
import {
  backFrom,
  onsetBefore,
  deleteNotes,
  editGraces,
  GRACE_EDITS,
  graceNotes,
  type GraceEdit,
  insertionAt,
  makeRoom,
  notesAt,
  respellNotes,
  courtesyNotes,
  carriesAccidental,
  carriesCourtesy,
  answerNotes,
  answerTurnsOn,
  removeAccidentals,
  splitNotes,
  meetNext,
  crossNotes,
  setDuration,
  lengthenNotes,
  setFingers,
  shiftNotes,
  stepNotes,
  invertNotes,
  mapPitchNotes,
  mapScaleNotes,
  notesIntoKey,
  retrogradeNotes,
  rotateNotes,
  steppedKey,
  tieNotes,
  tieOn,
  addIntervals,
  toggleAccidental,
  toggleQuarterTone,
  toggleMicrotone,
  toggleNaturalSign,
  writeRest,
  type Where,
  notesOf,
  writtenOver,
  carriesQuarterTone,
  carriesMicrotone,
  carriesNaturalSign,
} from './notes'
import { flagTempoAt, setBarKey, setTempoAt, tempoChangeAt, toggleMidBarline } from './bar-changes'
import { accidentalsSimplified } from './simplest-accidentals'
import { setTime } from './meters'
import { joinSection, moveSection, setSectionKind, setSectionWords } from './sections'
import { orderStaves, renamePlayer, renameStaffOf, withCast } from './staves'
import { setTempoMark, transpose } from './settings'
import { accompany } from './accompany'
import {
  addInstrument,
  addPlayer,
  changeInstrument,
  divide,
  moveInstrumentUp,
  removeInstrument,
  removeStaves,
  unison,
} from './instruments'
import { playersNumbered } from './player-numbers'
import { editMovements, movesCaret } from './movements'
import { stopCarried } from './insert-stop'
import {
  INSERT_SCOPES,
  insertReach,
  type EditorAction,
  type EditorState,
  type Selection,
  type TickSpan,
} from './state'
import {
  beamedAsEighths,
  beamNotes,
  carriesBeam,
  flagNotes,
  flagTurnsOn,
  flipStems,
  headNotes,
  inkNotes,
  inputMarked,
  trillNotes,
  speedNotes,
  delaySubstitutions,
  levelNotes,
  lookFingers,
  sizeMarks,
  regroupNotes,
  slashNotes,
  stemsTo,
  holdFermatas,
  carriesRhythmSlash,
} from './stems'
import { passNotes, playOnPass } from './passes'
import { velocityNotes } from './velocity'
import { swapped } from './swap'
import { overdubVoice, writeTake } from './take-edits'
import { withRatio } from './ratios'
import { cycledDots, toggledDot, toggledTuplet, withValue, type ChosenValue } from './values'
import { letterKey } from './letter-pitch'

type Keyed = Exclude<EditorAction, { readonly type: 'pitch' | 'openLayout' }>

function rowAfterRemoving(next: Draft, layer: Layer, place: number): Layer {
  if (layer === 'chords' || isHandLayer(layer)) return layer
  const at = staffPlace(layer)
  if (at > place) return singleStaff(at - 1)
  if (at < place) return layer
  const staves = shownRows(next).filter((row) => row !== 'chords')
  return staves[place] ?? staves.at(-1) ?? staffLeftFor(next)
}

function movedNote(state: EditorState, move: (key: Midi) => Midi | null): Partial<EditorState> {
  if (state.chordNote === null) return {}
  return { chordNote: move(state.chordNote) }
}

function valueChosen(state: EditorState, value: ChosenValue, joins = false): EditorState {
  if (state.layer === 'chords' || isEntering(state) || chosenNotes(state).length === 0)
    return { ...state, value, struck: null }
  const ticks = ticksOf(value, state.draft.meter)
  const onsets = new Set(chosenNotes(state).map((n) => n.startTick))
  const set = withRatio(
    setDuration(state.draft, state.layer, chosenSpan(state), ticks),
    state.layer,
    [...onsets],
    value,
  )
  const [onset] = onsets
  const group = value.tuplet && onsets.size === 1 ? ticks * value.tuplet.num : 0
  const filled =
    onset !== undefined && group > ticks
      ? writtenOver(
          set,
          state.layer,
          { from: onset + ticks, to: Math.min(onset + group, totalTicks(set)) },
          [],
        )
      : set
  return commit(state, filled, { value, struck: null, selection: state.selection }, joins)
}

function accidentalMoved(state: EditorState, next: Draft): Partial<EditorState> {
  if (state.chordNote === null || state.layer === 'chords') return {}
  const chosen = notesAt(state.draft, state.layer, state.caret).find(
    (n) => n.midi === state.chordNote,
  )
  const moved =
    chosen &&
    notesAt(next, state.layer, state.caret).find((n) => n.spelled.letter === chosen.spelled.letter)
  return moved ? { chordNote: moved.midi } : {}
}

function songTempo(
  state: EditorState,
  asked: Extract<EditorAction, { type: 'tempoChange' }> & { readonly tempo: number },
): EditorState {
  const { draft } = state
  const said = asked.text ?? (asked.word && (tempoTermOf(asked.word)?.text ?? asked.word)) ?? null
  const unit =
    asked.unit ?? (asked.keepsWords ? draft.tempoUnit : undefined) ?? beatUnit(draft.meter)
  const marked = setTempoMark(draft, asked.tempo, unit, asked.keepsWords ? undefined : said, null)
  return marked === draft ? state : commit(state, marked)
}

function noteEdit(
  state: EditorState,
  edit: (draft: Draft, layer: NoteLayer, where: Where) => Draft,
  where: (state: EditorState) => Where = spellSpan,
  joins = false,
): EditorState {
  if (state.layer === 'chords') return state
  return commit(
    state,
    edit(state.draft, state.layer, where(state)),
    { struck: null, selection: state.selection },
    joins,
  )
}

function accidentalEdit(
  state: EditorState,
  edit: (draft: Draft, layer: NoteLayer, where: Where) => Draft,
): EditorState {
  if (state.layer === 'chords') return state
  const next = edit(state.draft, state.layer, spellSpan(state))
  return commit(state, next, {
    struck: null,
    selection: state.selection,
    ...accidentalMoved(state, next),
  })
}

function wordedLine(
  state: EditorState,
  action: Extract<EditorAction, { type: 'lineWords' | 'lineWordsAt' }>,
): EditorState {
  const line = chosenLine(state)
  if (!line) return state
  const { words = '', at } = line
  const draft =
    action.type === 'lineWords'
      ? lineWorded(state.draft, line, action.words, at)
      : lineWorded(state.draft, line, words, action.at ?? undefined)
  return commit(state, draft, { mark: state.mark, struck: null, selection: state.selection })
}

function markNudged(
  state: EditorState,
  mark: MarkRef,
  action: Keyed,
  by: number | null,
): EditorState {
  if (!nudgeable(mark)) return noted({ ...state, mark: null }, action)
  const moved =
    by === null
      ? positionReset(state.draft, mark, moveIn(state))
      : nudged(state.draft, mark, by, moveIn(state))
  return moved === state.draft ? state : commit(state, moved, { mark, struck: null })
}

const ON_GRACE: ReadonlySet<EditorAction['type']> = new Set([
  'step',
  'shift',
  'accidental',
  'respell',
  'key',
  'delete',
  'grace',
])

function graceEdited(state: EditorState, action: Keyed): EditorState | null {
  const { draft, layer } = state
  if (layer === 'chords') return null
  const where = chosenSpan(state)
  const edited = (edit: GraceEdit, keep = true) =>
    commit(state, editGraces(draft, layer, where, edit), {
      struck: null,
      selection: state.selection,
      grace: keep,
    })
  switch (action.type) {
    case 'step':
      return edited(GRACE_EDITS.step(draft, action.steps))
    case 'shift':
      return edited(GRACE_EDITS.shift(draft, action.semitones))
    case 'accidental':
      return edited(GRACE_EDITS.accidental(draft, action.accidental))
    case 'respell':
      return edited(GRACE_EDITS.respell(action.direction ?? 1))
    case 'key':
      return edited(GRACE_EDITS.key(draft, action.key))
    case 'delete':
      return edited(GRACE_EDITS.delete(), false)
    default:
      return null
  }
}

const ENDS_GROWING: ReadonlySet<EditorAction['type']> = new Set([
  'rest',
  'deselect',
  'place',
  'layer',
  'voice',
  'undo',
  'undoTo',
  'redo',
  'delete',
])

const ENDS_WAITING: ReadonlySet<EditorAction['type']> = new Set([
  'deselect',
  'undo',
  'redo',
  'undoTo',
])

function grown(before: EditorState, after: EditorState): EditorState {
  const { growing } = before
  const at = after.struck?.at
  if (!growing || growing.layer !== after.layer || after.draft === before.draft || at === undefined)
    return after
  if (at <= growing.from) return after
  const drawn = lineOver(
    after.draft,
    growing.layer,
    { from: growing.from, to: at + 1 },
    growing.line,
    true,
  )
  return commit(after, drawn, {}, true)
}

function curvesAcross(state: EditorState, action: Keyed): readonly DraftSpan[] {
  if (action.type === 'tie') return tiesAcross(state)
  if (action.type !== 'line') return []
  const look = noteLineLook(action.line)
  const curve = look
    ? noteLineAcross(state, look)
    : action.line === 'slur'
      ? slurAcross(state)
      : null
  return curve ? [curve] : []
}

const turnsOnOf = (action: Keyed): boolean | undefined =>
  action.type === 'line' ? action.turnsOn : undefined

export function reduce(state: EditorState, action: EditorAction): EditorState {
  if (action.type === 'openLayout')
    return action.layoutRef === state.layoutRef ? state : { ...state, layoutRef: action.layoutRef }
  if (action.type === 'pitch') {
    const key = letterKey(state, action.letter, action.toward, action.shift)
    return key === null
      ? state
      : reduce(state, { type: 'key', key, time: 0, together: Number.NEGATIVE_INFINITY })
  }
  const curves = curvesAcross(state, action)
  const done =
    curves.length > 0
      ? commit(state, curvesToggled(state.draft, curves, turnsOnOf(action)), {
          struck: null,
          selection: state.selection,
          grace: state.grace,
        })
      : state.selection?.staffHead !== undefined && reachesStaves(action)
        ? acrossStaves(state, action)
        : caretStaves(state).length > 1 && atCaretStaves(action)
          ? onCaretStaves(state, action)
          : reduceChosen(state, action)
  const reached = reachKept(state, action, done)
  const held = changesFermatas(state, action)
    ? withFermatasEverywhere(
        dragBase(state, action.type === 'moveMark' && action.joins === true),
        reached.draft,
      )
    : reached.draft
  const next = UNDOING.has(action.type)
    ? reached
    : {
        ...reached,
        draft: withSlursOnNotes(
          state.draft,
          withStandingBarSigns(
            state.draft,
            withStandingRatios(state.draft, withLinkedDynamics(state.draft, held)),
          ),
        ),
      }
  const carried =
    next.insertStop !== null && next.draft !== state.draft
      ? { ...next, insertStop: stopCarried(state.draft, next.draft, next.insertStop) }
      : next
  const standing = onStandingStaff(carried)
  const grew =
    standing.growing && ENDS_GROWING.has(action.type) ? { ...standing, growing: null } : standing
  return grew.waiting.length > 0 && (grew.layer !== state.layer || ENDS_WAITING.has(action.type))
    ? { ...grew, waiting: [] }
    : grew
}

const isRestAt = (draft: Draft, layer: NoteLayer, at: Tick): boolean =>
  at < totalTicks(draft) &&
  !notesOf(draft, layer).some((n) => n.startTick <= at && at < n.startTick + n.durationTicks)

function restLifted(state: EditorState, layer: NoteLayer, steps: number): EditorState {
  const ref = noteRef(layer, printedRestAt(state.draft, layer, state.caret))
  const format = openFormat(state)
  const was = moveOf(format?.moves, ref, REST) ?? NO_OFFSET
  const next = movedLayout(format, ref, REST, { x: was.x, y: was.y + steps })
  return commit(
    state,
    { ...state.draft, layouts: withLayoutFormat(state.draft.layouts, state.layoutRef, next) },
    { struck: null },
  )
}

const UNDOING: ReadonlySet<EditorAction['type']> = new Set(['undo', 'redo', 'undoTo'])

const ACROSS_STAVES: ReadonlySet<EditorAction['type']> = new Set([
  'delete',
  'rest',
  'step',
  'shift',
  'accidental',
  'respell',
  'removeAccidentals',
  'courtesy',
  'mark',
  'clearArticulations',
  'notehead',
  'stem',
  'hide',
  'answer',
  'tie',
  'fingers',
  'transformScale',
  'mapPitches',
  'flag',
  'quarterTone',
  'naturalSign',
  'microtone',
  'scissors',
  'meetNext',
  'flip',
  'beam',
  'regroup',
  'intoKey',
  'invert',
  'rotate',
  'retrograde',
  'rhythmSlash',
  'markSize',
  'fingerLook',
  'fingerToAfter',
  'noteLevel',
  'finalSpeed',
  'trillAccidental',
  'ink',
  'pass',
  'velocity',
  'scale',
  'lyricVerse',
])

const FERMATA_EDITS: ReadonlySet<EditorAction['type']> = new Set([
  'mark',
  'fermataHold',
  'clearArticulations',
  'moveMark',
])

const changesFermatas = (state: EditorState, action: EditorAction): boolean =>
  FERMATA_EDITS.has(action.type) || (action.type === 'delete' && state.mark !== null)

const reachesStaves = (action: Keyed): boolean =>
  ACROSS_STAVES.has(action.type) ||
  (action.type === 'line' && action.line === 'slur') ||
  (action.type === 'chorus' && action.verse === undefined)

const atCaretStaves = (action: Keyed): boolean =>
  reachesStaves(action) || action.type === 'dynamics' || action.type === 'text'

const DROPS_REACH: ReadonlySet<EditorAction['type']> = new Set(['place', 'layer', 'deselect'])

const reachKept = (before: EditorState, action: EditorAction, after: EditorState): EditorState =>
  after.caretReach !== null &&
  (DROPS_REACH.has(action.type) ||
    !after.caretShown ||
    after.selection !== null ||
    after.layer !== before.layer)
    ? { ...after, caretReach: null }
    : after

function eachCaretStaff(
  state: EditorState,
  staves: readonly NoteLayer[],
  edit: (alone: EditorState, layer: NoteLayer) => EditorState,
  joins = false,
): EditorState {
  const ownLast = [...staves.filter((layer) => layer !== state.layer), state.layer].filter(
    (layer): layer is NoteLayer => layer !== 'chords' && staves.includes(layer),
  )
  const done = ownLast.reduce((now, layer, i) => {
    const alone = {
      ...now,
      layer,
      caret: state.caret,
      enteringAt: state.enteringAt && { ...state.enteringAt, layer },
      struck: null,
      caretReach: null,
      insert: state.insert && makesOwnRoom(state, layer, ownLast.slice(0, i)),
    }
    return edit(alone, layer)
  }, state)
  return asOneStep(
    state,
    {
      ...done,
      layer: state.layer,
      enteringAt: done.enteringAt && { ...done.enteringAt, layer: state.layer },
      insert: state.insert,
      caretReach: state.caretReach,
    },
    joins,
  )
}

const joinsLast = (action: Keyed): boolean => 'joins' in action && action.joins === true

function onCaretStaves(state: EditorState, action: Keyed): EditorState {
  const staves = caretStaves(state)
  const decided = decidedOnce(state, staves, action)
  return eachCaretStaff(state, staves, (alone) => reduceChosen(alone, decided), joinsLast(action))
}

const TOGGLES = [
  'line',
  'mark',
  'flag',
  'quarterTone',
  'microtone',
  'naturalSign',
  'rhythmSlash',
  'pass',
  'chorus',
  'accidental',
  'courtesy',
  'answer',
  'beam',
  'hide',
] as const satisfies readonly Keyed['type'][]

type Toggle = Extract<Keyed, { readonly type: (typeof TOGGLES)[number] }>

const ON_EVERY_MARK = new Set<EditorAction['type']>([
  'answer',
  'fermataHold',
  'finalSpeed',
  'flag',
  'flip',
  'hide',
  'intensity',
  'markSize',
  'moveToAllLayouts',
  'nudge',
  'placement',
  'resetPosition',
  'shift',
  'spanFlag',
  'step',
  'tempoFlag',
  'trillAccidental',
])

function markCarries(state: EditorState, mark: MarkRef, action: Keyed): boolean | null {
  const alone = markAlone(state, mark)
  switch (action.type) {
    case 'hide':
      return isMarkIn(state.draft, mark, 'hidden')
    case 'answer':
      return isMarkIn(state.draft, mark, 'answers')
    case 'spanFlag':
      return spanFlagApplies(action.flag)(alone) ? spanFlaggedAs(action.flag)(alone) : null
    case 'tempoFlag':
      return mark.kind === 'tempo'
        ? tempoChangeAt(state.draft, mark.tick)?.[action.flag] === true
        : null
    default:
      return true
  }
}

function everyMark(state: EditorState, shown: MarkRef, action: Keyed): EditorState {
  const marks = [shown, ...state.moreMarks]
  const on = markCarries(state, shown, action)
  const decided =
    action.type === 'flag' ? decidedOnce(markAlone(state, shown), [shown.layer], action) : action
  const edited = marks.reduce<{ readonly now: EditorState; readonly done: readonly MarkRef[] }>(
    ({ now, done }, mark) => {
      if (markCarries(state, mark, action) !== on) return { now, done: [...done, mark] }
      const next = reduceChosen(markAlone(now, mark), decided)
      return { now: next, done: [...done, next.mark ?? mark] }
    },
    { now: state, done: [] },
  )
  const [mark = shown, ...moreMarks] = edited.done
  return asOneStep(state, {
    ...edited.now,
    mark,
    moreMarks,
    layer: state.layer,
    caret: state.caret,
  })
}

const isToggle = (action: Keyed): action is Toggle => TOGGLES.some((type) => type === action.type)

function turnsOnAt(state: EditorState, layer: NoteLayer, action: Toggle): boolean | null {
  const here = { ...state, layer }
  const unlessAll = (carried: (notes: readonly PlacedNote[]) => boolean): boolean | null => {
    const notes = spellNotes(here)
    return notes.length === 0 ? null : !carried(notes)
  }
  switch (action.type) {
    case 'line': {
      const already = lineDrawn(here, action.line)
      return already === null ? null : !already
    }
    case 'mark':
      return markTurnsOn(state.draft, layer, markSpan(here, action.mark), action.mark)
    case 'flag':
      return flagTurnsOn(state.draft, layer, spellSpan(here), action.flag)
    case 'quarterTone':
      return unlessAll((notes) => carriesQuarterTone(notes, action.accidental))
    case 'microtone':
      return unlessAll((notes) => carriesMicrotone(notes, action.accidental))
    case 'naturalSign':
      return unlessAll((notes) => carriesNaturalSign(notes, action.sign))
    case 'rhythmSlash':
      return unlessAll(carriesRhythmSlash)
    case 'pass':
      return unlessAll((notes) => playOnPass(notes, action.pass))
    case 'chorus':
      return chorusTurnsOn(state.draft, layer, spellSpan(here))
    case 'accidental':
      return unlessAll((notes) => carriesAccidental(notes, action.accidental))
    case 'courtesy':
      return unlessAll((notes) => carriesCourtesy(notes, action.look))
    case 'hide':
      return restsTurnHidden(state.draft, layer, chosenSpan(here), state.voice)
    case 'answer':
      return answerTurnsOn(spellNotes(here), action.of ?? 'notes')
    case 'beam': {
      const { beam } = action
      return beam === null ? null : unlessAll((notes) => carriesBeam(notes, beam))
    }
  }
}

function decidedOnce(state: EditorState, staves: readonly NoteLayer[], action: Keyed): Keyed {
  if (action.type === 'scale') return { about: scaledAbout(state), ...action }
  if (!isToggle(action)) return action
  const turns = staves.flatMap((layer) =>
    eachVoiceEdited({ ...state, layer }, action).map((alone) => turnsOnAt(alone, layer, action)),
  )
  return turns.every((turn) => turn === null)
    ? action
    : { turnsOn: turns.some((turn) => turn === true), ...action }
}

function acrossStaves(state: EditorState, action: Keyed): EditorState {
  const { selection } = state
  const staves = selectedStaves(state.draft, state.layer, selection)
  const decided = decidedOnce(state, staves, action)
  const done = staves.reduce(
    (now, layer) => reduceChosen({ ...now, layer, selection, mark: null, moreMarks: [] }, decided),
    state,
  )
  return asOneStep(
    state,
    {
      ...done,
      layer: state.layer,
      selection,
      caret: placed(done.draft, state.layer, state.caret),
    },
    joinsLast(action),
  )
}

function reduceChosen(state: EditorState, action: Keyed): EditorState {
  if (action.type === 'marksOnly') {
    if (state.layer === 'chords') return state
    const span = state.selection ? selectionSpan(state.selection) : { from: 0, to: Infinity }
    const [first, ...rest] = marksIn(state.draft, state.layer, span, action.kind)
    if (!first) return state
    const chosen = reduceChosen(state, { type: 'chooseMark', mark: first })
    return { ...chosen, moreMarks: rest }
  }
  if (action.type === 'markHere') {
    if (state.layer === 'chords') return state
    const chosen = state.mark
    const at = chosen ? markAnchor(state.draft, chosen) : state.caret
    const here = marksAt(state.draft, state.layer, at)
    const now = chosen ? here.findIndex((each) => sameMark(each, chosen)) : -1
    const index =
      now === -1 ? (action.direction === 1 ? 0 : here.length - 1) : now + action.direction
    const next = here[index]
    if (!next) return chosen ? { ...state, mark: null, moreMarks: [] } : state
    return reduceChosen(state, { type: 'chooseMark', mark: next })
  }
  if (action.type === 'chooseMark') {
    if (action.more && state.mark) return withMore(state, action.mark)
    const tied = tiedMidi(action.mark.kind)
    const placed = noted(
      { ...state, mark: null },
      {
        type: 'place',
        tick: markAnchor(state.draft, action.mark),
        layer: action.mark.layer,
        ...(tied === null ? {} : { key: midi(tied) }),
      },
    )
    return { ...placed, mark: action.mark, moreMarks: [] }
  }
  if (action.type === 'holdMark') {
    const chosen = [...(state.mark ? [state.mark] : []), ...state.moreMarks]
    const others = chosen.filter((each) => !sameMark(each, action.mark))
    return others.length < chosen.length
      ? { ...state, mark: action.mark, moreMarks: others }
      : state
  }
  const mark = state.mark
  if (mark && state.moreMarks.length > 0 && ON_EVERY_MARK.has(action.type))
    return everyMark(state, mark, action)
  if (
    mark &&
    state.moreMarks.length > 0 &&
    action.type !== 'delete' &&
    action.type !== 'selectMore' &&
    action.type !== 'offsets' &&
    action.type !== 'moveScope' &&
    action.type !== 'placeMark'
  )
    return reduceChosen({ ...state, moreMarks: [] }, action)
  if (!mark)
    return action.type === 'moveMark' || action.type === 'stretchMark'
      ? state
      : noted(state, action)
  switch (action.type) {
    case 'delete':
      return commit(state, [mark, ...state.moreMarks].reduce(unmark, state.draft), {
        mark: null,
        moreMarks: [],
        struck: null,
      })
    case 'selectMore':
      return {
        ...state,
        moreMarks: marksLike(state.draft, mark).filter((each) => !sameMark(each, mark)),
      }
    case 'moveMark': {
      const joins = action.joins ?? false
      const before = dragBase(state, joins)
      const layers = action.layers ?? { from: mark.layer, to: mark.layer }
      const moved = moveMark(
        before,
        { ...mark, layer: layers.from, tick: action.from },
        action.to,
        layers.to,
      )
      if (moved === before && !joins) return state
      const [at, layer] = moved === before ? [action.from, layers.from] : [action.to, layers.to]
      const { curve: _side, ...plain } = mark
      const now = layer === mark.layer ? { ...mark, tick: at } : { ...plain, tick: at, layer }
      return commit(state, moved, { mark: now, caret: at, layer, struck: null }, joins)
    }
    case 'stretchMark': {
      const joins = action.joins ?? false
      const before = dragBase(state, joins)
      const stretched = stretchMark(
        before,
        {
          ...mark,
          tick: action.from,
          ...(action.until === undefined ? {} : { to: action.until }),
        },
        action.end,
        action.to,
      )
      if (stretched.draft === before && !joins) return state
      return commit(
        state,
        stretched.draft,
        {
          mark: {
            ...mark,
            tick: stretched.tick,
            ...(mark.to !== undefined && action.end === 'end'
              ? { to: stretched.draft === before ? (action.until ?? mark.to) : action.to }
              : {}),
          },
          caret: action.to,
          layer: mark.layer,
          struck: null,
        },
        joins,
      )
    }
    case 'arch': {
      const shaped = arched(state.draft, mark, action.to, moveIn(state))
      return shaped === state.draft && !action.joins
        ? state
        : commit(state, shaped, { mark, struck: null }, action.joins ?? false)
    }
    case 'slurEnd': {
      const raised = mark.kind.startsWith('tie')
        ? tieEndRaised(state.draft, mark, action.end, action.to.y, moveIn(state))
        : slurEndMoved(state.draft, mark, action.end, action.to, moveIn(state))
      return raised === state.draft && !action.joins
        ? state
        : commit(state, raised, { mark, struck: null }, action.joins ?? false)
    }
    case 'placeMark': {
      const joins = action.joins ?? false
      const before = dragBase(state, joins)
      const where = moveIn(state)
      const was = markOffsetOf(before, mark, where.layout)
      const moved = state.moreMarks.reduce(
        (draft, each) => {
          const own = markOffsetOf(before, each, where.layout)
          return placedMark(
            draft,
            each,
            own.x + action.along - was.x,
            own.y + action.by - was.y,
            where,
          )
        },
        placedMark(before, mark, action.along, action.by, where),
      )
      if (moved === before && !joins) return state
      return commit(state, moved, { mark, struck: null }, joins)
    }
    case 'nudge':
      return markNudged(state, mark, action, action.by)
    case 'resetPosition': {
      if (!action.everywhere) return markNudged(state, mark, action, null)
      const reset = positionResetEverywhere(state.draft, mark)
      return reset === state.draft ? state : commit(state, reset, { mark, struck: null })
    }
    case 'moveScope':
    case 'flag':
    case 'spanFlag':
    case 'markSize':
    case 'fermataHold':
    case 'finalSpeed':
    case 'tempoFlag':
    case 'trillAccidental':
      return { ...noted(state, action), mark }
    case 'moveToAllLayouts': {
      const moved = movedInAllLayouts(state.draft, mark, state.layoutRef)
      return moved === state.draft ? state : commit(state, moved, { mark, struck: null })
    }
    case 'step':
      return markNudged(state, mark, action, action.steps)
    case 'shift':
      return markNudged(
        state,
        mark,
        action,
        Math.sign(action.semitones) * (Math.abs(action.semitones) >= 12 ? 4 : 1),
      )
    case 'offsets': {
      const moved = action.moves.reduce(
        (draft, { mark: each, by }) => nudged(draft, each, by, moveIn(state)),
        state.draft,
      )
      return moved === state.draft ? state : commit(state, moved, { mark, struck: null })
    }
    case 'intensity': {
      const stepped = intensityStepped(state.draft, mark, action.direction)
      return stepped === state.draft ? state : commit(state, stepped, { mark, struck: null })
    }
    case 'hide':
    case 'answer': {
      const set = action.type === 'hide' ? 'hidden' : 'answers'
      const flagged = markSetToggled(state.draft, mark, set)
      return flagged === state.draft ? state : commit(state, flagged, { mark, struck: null })
    }
    case 'flip': {
      const side = mark.curve === 'above' ? 'below' : 'above'
      const flipped = markSided(state.draft, mark, side)
      return flipped === state.draft
        ? state
        : commit(state, flipped, { mark: { ...mark, curve: side }, struck: null })
    }
    case 'lineWords':
    case 'lineWordsAt':
      return wordedLine(state, action)
    case 'placement': {
      const placed = markSided(state.draft, mark, action.side)
      const { curve: _side, ...plain } = mark
      return placed === state.draft
        ? state
        : commit(state, placed, {
            mark: action.side === null ? plain : { ...mark, curve: action.side },
            struck: null,
          })
    }
    case 'repeat': {
      const to = markStep(state.draft, mark, 1)
      return to === null ? state : markCopied(state, mark, to)
    }
    case 'copyTo': {
      if (isPedalMark(mark.kind) && action.layer !== mark.layer)
        return noted({ ...state, mark: null }, action)
      const to = placeNear(state.draft, action.layer, mark.kind, action.tick)
      return to === null ? state : markCopied(state, mark, to, action.layer)
    }
    case 'markStep': {
      const to = markStep(state.draft, mark, action.direction)
      return to === null ? state : reduce(state, { type: 'moveMark', from: mark.tick, to })
    }
    case 'lengthen': {
      const last = lineEndOf(state.draft, mark)
      if (last === null || action.joins) return noted({ ...state, mark: null }, action)
      const to = markStep(
        state.draft,
        { ...mark, layer: lineEndLayer(state.draft, mark), tick: last },
        action.steps > 0 ? 1 : -1,
      )
      return to === null
        ? state
        : reduce(state, { type: 'stretchMark', from: mark.tick, end: 'end', to })
    }
    case 'chordNote':
      return chordNoteStep(state, action.direction)
    case 'deselect':
      return { ...state, mark: null }
    case 'undo':
    case 'redo':
      return undone(state, action.type)
    case 'undoTo':
      return undoneTo(state, action.steps)
    default:
      return noted({ ...state, mark: null }, action)
  }
}

function withMore(state: EditorState, added: MarkRef): EditorState {
  const chosen = [...(state.mark ? [state.mark] : []), ...state.moreMarks]
  const kept = chosen.filter((each) => !sameMark(each, added))
  const all = kept.length < chosen.length ? kept : [...chosen, added]
  const [first, ...rest] = all
  return { ...state, mark: first ?? null, moreMarks: rest }
}

function markCopied(
  state: EditorState,
  mark: MarkRef,
  to: Tick,
  layer: NoteLayer = mark.layer,
): EditorState {
  const copied = copyMark(state.draft, mark, to, layer)
  const { curve: _side, ...copy } = mark
  return copied === state.draft
    ? state
    : commit(state, copied, {
        mark: layer === mark.layer ? { ...mark, tick: to } : { ...copy, tick: to, layer },
        caret: to,
        layer,
        struck: null,
      })
}

function noted(state: EditorState, action: Keyed): EditorState {
  if (!state.grace) return voiced(state, action)
  if (action.type === 'deselect') return { ...state, grace: false }
  const onGrace = graceEdited(state, action)
  if (onGrace) return onGrace
  const next = voiced(state, action)
  if (action.type === 'undo' || action.type === 'redo') return next
  const kept = ON_GRACE.has(action.type) || (action.type === 'place' && action.grace === true)
  return next.grace && !kept ? { ...next, grace: false } : next
}

const voiced = (state: EditorState, action: Keyed): EditorState =>
  editsAVoice(action) && state.layer !== 'chords'
    ? inEachVoice(state, decidedOnce(state, [state.layer], action))
    : reduced(state, action)

const inEachVoice = (state: EditorState, action: Keyed): EditorState =>
  editedInVoices(state, action, (alone) => reduced(alone, action))

const enteringAsShown = (state: EditorState): EditorState => {
  const enters =
    state.caretShown &&
    state.selection === null &&
    state.layer !== 'chords' &&
    !isEntering(state) &&
    chosenNotes(state).length > 0
  return enters ? entering({ ...state, value: shownValue(state) ?? state.value }) : state
}

const stillEntering = (state: EditorState, next: EditorState): EditorState =>
  isEntering(state) ? entering(next) : next

function played(state: EditorState, key: Midi, time: number, together?: number): EditorState {
  const after = grown(state, keyPlayed(state, key, time, together))
  const kept = stillEntering(
    state,
    state.caretLocked && after.layer === state.layer ? { ...after, caret: state.caret } : after,
  )
  const written = kept.struck?.written ? kept.struck : null
  const layer = written?.layer ?? kept.layer
  if ((!state.forceInput && !state.slashInput) || kept.draft === state.draft || layer === 'chords')
    return kept
  const draft = inputMarked(kept.draft, layer, written?.at ?? state.caret, {
    forced: state.forceInput,
    slashed: state.slashInput,
  })
  return draft === kept.draft ? kept : { ...kept, draft }
}

function playedAtCaret(
  state: EditorState,
  key: Midi,
  time: number,
  together = STRUCK_TOGETHER_MS,
): EditorState {
  const staves = caretStaves(state)
  if (staves.length < 2) return played(state, key, time, together)
  const { struck } = state
  const back = struck?.written && time - struck.time <= together ? state.past.at(-1) : undefined
  const joined = back && struck ? struck : { keys: [], time, at: state.caret }
  const start = back
    ? { ...state, draft: back.draft, past: state.past.slice(0, -1), caret: joined.at }
    : state
  const keys = [...joined.keys, key]
  const shares = sharedOut(keys, staves)
  const done = eachCaretStaff(
    start,
    shares.map(({ layer }) => layer),
    (alone, layer) =>
      (shares.find((share) => share.layer === layer)?.keys ?? []).reduce(
        (now, each, i) =>
          played(now, each, 0, i === 0 ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY),
        alone,
      ),
  )
  return {
    ...done,
    struck: {
      at: joined.at,
      time: joined.time,
      keys,
      layer: state.layer,
      written: done.draft !== start.draft,
    },
  }
}

function reduced(state: EditorState, action: Keyed): EditorState {
  const { draft, layer, caret } = state
  switch (action.type) {
    case 'layer':
      return {
        ...state,
        slashInput: false,
        layer: action.layer,
        caret: placed(draft, action.layer, action.tick ?? caret),
        selection: null,
        chordNote: null,
        struck: null,
      }
    case 'value': {
      const onNote =
        action.retime === true &&
        !isEntering(state) &&
        state.waiting.length === 0 &&
        layer !== 'chords' &&
        notesAt(draft, layer, caret).length > 0
      if (!onNote && state.caretShown && layer !== 'chords' && state.selection === null) {
        const value = withValue(state.value, action.value, draft.meter)
        const [first, ...rest] = state.waiting
        if (first !== undefined)
          return rest.reduce(
            (held, key) => playedAtCaret(held, key, 0, Number.POSITIVE_INFINITY),
            playedAtCaret({ ...state, value, waiting: [] }, first, 0, Number.NEGATIVE_INFINITY),
          )
        if (state.restInput) return reduced({ ...state, value }, { type: 'rest' })
        return entering({ ...state, value, struck: null })
      }
      return valueChosen(
        state,
        withValue(shownValue(state) ?? state.value, action.value, draft.meter),
      )
    }
    case 'lengthen': {
      if (layer === 'chords') return state
      const changed = lengthenNotes(
        draft,
        layer,
        chosenSpan(state),
        action.steps * (action.byValue ? stepOf(state) : state.grid),
        state.grid,
      )
      if (changed.draft === draft) return state
      const covered = (selection: Selection): Selection => {
        const span = selectionSpan(selection)
        const over = { from: span.from, to: Math.max(span.to, changed.end) }
        return { ...selection, anchor: over, head: over }
      }
      return commit(
        state,
        changed.draft,
        { struck: null, selection: state.selection && covered(state.selection) },
        action.joins ?? false,
      )
    }
    case 'cycleDots': {
      const shown = shownValue(state) ?? state.value
      const value = cycledDots(shown, draft.meter)
      return value === shown ? state : valueChosen(state, value)
    }
    case 'dot':
    case 'tuplet': {
      const shown = shownValue(state) ?? state.value
      const value =
        action.type === 'dot'
          ? toggledDot(shown, draft.meter, action.dots ?? state.dotting)
          : toggledTuplet(shown, action, draft.meter)
      return value === shown ? state : valueChosen(state, value)
    }
    case 'moveScope':
      return {
        ...state,
        moveScope: action.scope ?? (state.moveScope === 'global' ? 'local' : 'global'),
      }
    case 'insertStop':
      return { ...state, insertStop: state.insertStop === null ? insertPlace(state) : null }
    case 'insertScope':
      return {
        ...state,
        insertScope:
          action.scope ??
          INSERT_SCOPES[(INSERT_SCOPES.indexOf(state.insertScope) + 1) % INSERT_SCOPES.length] ??
          'voice',
      }
    case 'noteInput':
      if (!state.caretShown) return action.on === false ? state : { ...state, caretShown: true }
      if (action.system !== undefined) return moveCaret(state, 'system', action.system, false)
      return action.on === true ? state : { ...state, caretShown: false, waiting: [], struck: null }
    case 'pitchFirst':
      return { ...state, pitchFirst: !state.pitchFirst, waiting: [] }
    case 'restInput':
      return { ...state, restInput: !state.restInput, waiting: [] }
    case 'forceInput':
      return { ...state, forceInput: !state.forceInput }
    case 'dotting':
      return { ...state, dotting: action.dots }
    case 'graceKind':
      return { ...state, graceKind: action.kind }
    case 'addOnDrag':
      return { ...state, addOnDrag: !state.addOnDrag }
    case 'mergePedals': {
      const span = state.selection ? selectionSpan(state.selection) : { from: 0, to: Infinity }
      const merged = mergePedalLines(draft, span.from, span.to)
      return merged === draft ? state : commit(state, merged, { selection: state.selection })
    }
    case 'splitPedals': {
      const span = state.selection
        ? selectionSpan(state.selection)
        : { from: state.caret, to: state.caret }
      const split = splitPedalLines(draft, span.from, span.to)
      return split === draft ? state : commit(state, split, { selection: state.selection })
    }
    case 'reachCaret':
      return caretReached(state, action.direction)
    case 'lockCaret':
      return { ...state, caretLocked: !state.caretLocked }
    case 'mode':
      return {
        ...state,
        mode: state.mode === action.mode ? 'replace' : action.mode,
        struck: null,
      }
    case 'insert':
      return { ...state, insert: !state.insert, struck: null }
    case 'voice': {
      if (layer === 'chords') return state
      if (action.create === undefined)
        return {
          ...state,
          voice: nextVoice(notesOf(draft, layer), state.voice),
          slashInput: false,
          struck: null,
        }
      const created = createdVoice(notesOf(draft, layer))
      return created === null
        ? state
        : { ...state, voice: created, slashInput: action.create === 'slash', struck: null }
    }
    case 'move':
      return moveCaret(state, action.by, action.direction, action.extend ?? false)
    case 'advance':
      return state.caretShown
        ? stillEntering(
            state,
            placeCaret(state, caret + stepOf(enteringAsShown(state)), layer, false),
          )
        : state
    case 'endTuplet':
      return state.value.tuplet
        ? { ...state, value: { value: state.value.value, dots: 0 }, struck: null }
        : state
    case 'place': {
      const inHand =
        action.voice === undefined || action.voice === state.voice
          ? state
          : { ...state, voice: action.voice, slashInput: false }
      const placed = placeCaret(
        inHand,
        action.tick,
        action.layer,
        action.extend ?? false,
        action.key,
      )
      const graced =
        action.grace === true &&
        placed.layer !== 'chords' &&
        notesAt(placed.draft, placed.layer, placed.caret).some(
          (n) => (n.marks?.grace?.length ?? 0) > 0,
        )
      return graced ? { ...placed, grace: true } : placed
    }
    case 'filter': {
      if (layer === 'chords') return state
      if (state.selection)
        return { ...state, selection: { ...state.selection, keep: action.keep }, chordNote: null }
      if (action.keep !== 'top' && action.keep !== 'bottom') return state
      const here = notesAt(draft, layer, caret)
      if (here.length < 2) return state
      const edge = action.keep
      const kept = here.reduce((held, n) =>
        (edge === 'top' ? n.midi > held.midi : n.midi < held.midi) ? n : held,
      )
      return { ...state, chordNote: kept.midi }
    }
    case 'leaveOut': {
      if (!state.selection) return state
      const was = state.selection.without ?? []
      const without = was.includes(action.kind)
        ? was.filter((kind) => kind !== action.kind)
        : [...was, action.kind]
      const { without: _was, ...selection } = state.selection
      return {
        ...state,
        selection: without.length > 0 ? { ...selection, without } : selection,
      }
    }
    case 'selectMore': {
      if (state.chordNote !== null) return { ...state, chordNote: null }
      const span = state.selection ? selectionSpan(state.selection) : { from: caret, to: caret + 1 }
      const first = barAt(draft, span.from)
      const last = barAt(draft, Math.max(span.from, span.to - 1))
      const bars = { from: first.start, to: last.start + last.bar.ticks }
      const grown =
        bars.from === span.from && bars.to === span.to ? { from: 0, to: totalTicks(draft) } : bars
      if (grown.from === span.from && grown.to === span.to) return state
      const staffHead = state.selection?.staffHead
      return {
        ...state,
        selection: { anchor: grown, head: grown, ...(staffHead ? { staffHead } : {}) },
        caret: grown.from,
        chordNote: null,
      }
    }
    case 'selectAll': {
      const whole = { from: 0, to: totalTicks(draft) }
      if (whole.to === 0) return state
      const selection = { anchor: whole, head: whole }
      const rows = noteRows(draft)
      const [top] = rows
      const staffHead = rows.at(-1)
      const everyStaff = layer !== 'chords' && top && staffHead && rows.length > 1
      return {
        ...state,
        ...(everyStaff ? { layer: top } : {}),
        selection: everyStaff ? { ...selection, staffHead } : selection,
        caret: 0,
        chordNote: null,
      }
    }
    case 'deselect':
      return state.selection === null && state.chordNote === null
        ? state
        : { ...state, selection: null, chordNote: null }
    case 'chordNote': {
      const walked = chordNoteStep(state, action.direction)
      return action.onward && walked === state ? staffStep(state, action.direction) : walked
    }
    case 'staff':
      return staffStep(state, action.direction)
    case 'reachStaff':
      return reachStaff(state, action.direction, action.far)
    case 'spanStaves':
      return spanStaves(state, action.to)
    case 'voiceStep':
      return voiceStep(state, action.direction)
    case 'key':
      if (!state.caretShown) return state
      return state.pitchFirst && layer !== 'chords'
        ? keyWaiting(state, action.key, action.time, action.together)
        : playedAtCaret(enteringAsShown(state), action.key, action.time, action.together)
    case 'rest': {
      if (layer === 'chords') return state
      if (state.selection) {
        const span = selectionSpan(state.selection)
        return commit(state, deleteNotes(draft, layer, chosenSpan(state)), {
          caret: span.from,
          selection: state.selection,
          struck: null,
        })
      }
      if (!state.caretShown) return state
      const enters = enteringAsShown(state)
      const ticks = stepOf(enters)
      const reach = insertReach(state)
      const room = state.insert ? makeRoom(draft, layer, caret, ticks, reach) : draft
      const lasts = state.insert ? insertionAt(draft, caret, ticks, reach).ticks : ticks
      const result = writeRest(room, layer, caret, lasts)
      return stillEntering(
        enters,
        commit(enters, result.draft, {
          caret: state.caretLocked ? caret : result.end,
          struck: null,
        }),
      )
    }
    case 'delete': {
      if (layer !== 'chords') {
        const span = chosenSpan(state)
        if (typeof span !== 'number' && 'from' in span)
          return commit(state, takenAway(state, layer, span), {
            caret: span.from,
            selection: null,
            struck: null,
          })
        if (typeof span !== 'number')
          return commit(state, deleteNotes(draft, layer, span), {
            chordNote: null,
            struck: null,
          })
        const at = !action.back
          ? caret
          : state.caretShown
            ? onsetBefore(draft, layer, caret)
            : backFrom(draft, layer, caret)
        if (at === null) return { ...state, struck: null }
        return commit(state, takenAway(state, layer, at), { caret: at, struck: null })
      }
      if (state.selection) return barsEdited(state, 'delete')
      const bar = barAt(draft, caret)
      const at = caret - bar.start
      const here = bar.bar.chords.some((chord) => chord.at === at)
      const before = bar.bar.chords.findLast((chord) => chord.at < at)
      const target = here || !action.back || !before ? at : before.at
      return commit(state, deleteChord(draft, bar.index, target), {
        caret: bar.start + target,
        struck: null,
      })
    }
    case 'step':
      if (layer !== 'chords' && !state.selection && isRestAt(draft, layer, caret))
        return restLifted(state, layer, action.steps)
      return layer === 'chords'
        ? state
        : commit(
            state,
            stepNotes(draft, layer, chosenSpan(state), action.steps),
            {
              struck: null,
              selection: state.selection,
              ...movedNote(state, (key) =>
                steppedKey(keyAt(draft, state.caret), key, action.steps),
              ),
            },
            action.joins ?? false,
          )
    case 'addStaff': {
      const { type: _type, place, ...instrument } = action
      const next = addPlayer(draft, place, instrument)
      const added = singleStaff(Math.max(0, Math.min(action.place, draft.staves.length)))
      return commit(state, next, {
        layer: added,
        caret: placed(next, added, caret),
        selection: null,
        chordNote: null,
        struck: null,
      })
    }
    case 'removeStaff': {
      const next = removeStaves(draft, action.place, action.count ?? 1)
      if (next === draft) return state
      return commit(state, next, {
        layer: rowAfterRemoving(next, layer, action.place),
        selection: null,
        chordNote: null,
        struck: null,
      })
    }
    case 'reduceToPiano': {
      const next = pianoReduction(draft)
      return next === draft ? state : commit(state, next)
    }
    case 'closeScore':
    case 'openScore': {
      const next = action.type === 'closeScore' ? closedScore(draft) : openedScore(draft)
      if (next === draft) return state
      return commit(state, next, {
        layer: isHandLayer(layer) || layer === 'chords' ? layer : singleStaff(0),
        selection: null,
        chordNote: null,
        struck: null,
      })
    }
    case 'renameStaff':
      return commit(state, renameStaffOf(draft, action.place, action.name))
    case 'renamePlayer': {
      const next = renamePlayer(draft, action.id, action.name)
      return next === draft ? state : commit(state, next)
    }
    case 'cast': {
      const next = withCast(draft, action.cast)
      return next === draft ? state : commit(state, next)
    }
    case 'addInstrument': {
      const { type: _type, player, ...added } = action
      const next = addInstrument(draft, player, added)
      return next === draft ? state : commit(state, next)
    }
    case 'moveInstrumentUp': {
      const next = moveInstrumentUp(draft, action.player, action.at)
      return next === draft ? state : commit(state, next)
    }
    case 'removeInstrument': {
      const next = removeInstrument(draft, action.player, action.at)
      if (next === draft) return state
      return commit(state, next, {
        layer: isHandLayer(layer) || layer === 'chords' ? layer : singleStaff(0),
        selection: null,
        chordNote: null,
        struck: null,
      })
    }
    case 'movement': {
      const next = editMovements(draft, action.edit)
      if (next === draft) return state
      return commit(
        state,
        next,
        movesCaret(draft, action.edit)
          ? { caret: 0, selection: null, chordNote: null, struck: null }
          : {},
      )
    }
    case 'addExtraStaff': {
      const bars = chosenBars(state)
      const next = addExtraStaff(draft, bars, action.hand, action.side)
      const added = extraLayer(next, action.hand, action.side)
      if (next === draft || added === undefined) return state
      return commit(state, next, {
        layer: added,
        caret: barsSpan(next, bars)?.from ?? caret,
        chordNote: null,
        struck: null,
      })
    }
    case 'removeExtraStaff': {
      const next = removeExtraStaves(state)
      if (next.draft === draft) return state
      return commit(state, next.draft, {
        layer: next.layer,
        selection: null,
        chordNote: null,
        struck: null,
      })
    }
    case 'divisi':
    case 'unison': {
      if (layer === 'chords' || isHandLayer(layer)) return state
      const bars = chosenBars(state)
      const next =
        action.type === 'divisi'
          ? divide(draft, layer, bars, action.parts)
          : unison(draft, layer, bars.from)
      return next === draft ? state : commit(state, next)
    }
    case 'orderStaves': {
      const next = orderStaves(draft, action.order)
      if (next === draft) return state
      const kept =
        layer === 'chords' || isHandLayer(layer)
          ? layer
          : singleStaff(action.order.filter(isSingleStaff).indexOf(layer))
      return commit(state, next, { layer: kept, selection: null, chordNote: null, struck: null })
    }
    case 'staffInstrument':
      return commit(
        state,
        changeInstrument(draft, action.place, {
          ...(action.name === undefined ? {} : { name: action.name }),
          clef: action.clef,
          ...(action.transposition ? { transposition: action.transposition } : {}),
        }),
      )
    case 'piano': {
      if (draft.leadSheet === action.hidden || (action.hidden && !hasOwnStaves(draft))) return state
      const next = playersNumbered({ ...draft, leadSheet: action.hidden }, 'piano')
      const leaves = action.hidden && isHandLayer(layer)
      return commit(state, next, leaves ? { layer: staffLeftFor(next), struck: null } : {})
    }
    case 'shift':
      return layer === 'chords'
        ? state
        : commit(
            state,
            shiftNotes(draft, layer, chosenSpan(state), action.semitones, action.steps),
            {
              struck: null,
              selection: state.selection,
              ...movedNote(state, (key) => {
                const moved = key + action.semitones
                return moved < PIANO.from || moved > PIANO.to ? key : midi(moved)
              }),
            },
          )
    case 'accidental':
      return accidentalEdit(state, (d, l, w) =>
        toggleAccidental(d, l, w, action.accidental, action.turnsOn),
      )
    case 'quarterTone':
      return accidentalEdit(state, (d, l, w) =>
        toggleQuarterTone(d, l, w, action.accidental, action.turnsOn),
      )
    case 'naturalSign':
      return accidentalEdit(state, (d, l, w) =>
        toggleNaturalSign(d, l, w, action.sign, action.turnsOn),
      )
    case 'microtone':
      return accidentalEdit(state, (d, l, w) =>
        toggleMicrotone(d, l, w, action.accidental, action.turnsOn),
      )
    case 'grace': {
      if (layer === 'chords') return state
      const graced = graceNotes(draft, layer, chosenSpan(state), action.kind ?? state.graceKind)
      return commit(state, graced.draft, {
        struck: null,
        selection: state.selection,
        grace: graced.on,
      })
    }
    case 'respell':
      return layer === 'chords'
        ? chordRespelt(state)
        : noteEdit(state, (d, l, w) => respellNotes(d, l, w, action.direction ?? 1))
    case 'simplifyAccidentals':
      return accidentalsSimplified(state)
    case 'renameChord':
      return layer === 'chords' ? chordRenamed(state) : state
    case 'chordLook':
      return layer === 'chords' ? chordLooked(state, action.look) : state
    case 'scissors':
      return noteEdit(state, (d, l, w) =>
        splitNotes(d, l, w, ticksOf(state.value, d.meter), action.every === true),
      )
    case 'meetNext':
      return noteEdit(state, (d, l, w) => meetNext(d, l, w, action.fit))
    case 'removeAccidentals':
      return accidentalEdit(state, removeAccidentals)
    case 'courtesy':
      return noteEdit(state, (d, l, w) => courtesyNotes(d, l, w, action.look, action.turnsOn))
    case 'hide':
      return layer === 'chords'
        ? chordLooked(state, 'hidden')
        : noteEdit(state, (d, l, w) => hideRests(d, l, w, state.voice, action.turnsOn), chosenSpan)
    case 'answer':
      return layer === 'chords'
        ? chordLooked(state, 'answer')
        : noteEdit(state, (d, l, w) => answerNotes(d, l, w, action.of ?? 'notes', action.turnsOn))
    case 'lineWords':
    case 'lineWordsAt':
      return wordedLine(state, action)
    case 'nudge':
    case 'placement':
    case 'placeMark':
    case 'arch':
    case 'slurEnd':
      return state
    case 'resetPosition': {
      const reset = positionsReset(draft, chosenBars(state), state.layoutRef)
      return reset === draft
        ? state
        : commit(state, reset, { struck: null, selection: state.selection })
    }
    case 'stem':
      return noteEdit(state, (d, l, w) => stemsTo(d, l, w, action.side))
    case 'tupletSide':
      return noteEdit(state, (d, l) => tupletSided(d, l, caret, action.side))
    case 'beamEnd': {
      const raised = beamEndRaised(
        draft,
        action.layer,
        action.tick,
        action.end,
        action.by,
        moveIn(state),
      )
      return raised === draft && !action.joins
        ? state
        : commit(state, raised, { struck: null, selection: state.selection }, action.joins ?? false)
    }
    case 'stemLength':
      return noteEdit(
        state,
        (d, l) => stemLengthened(d, l, caret, action.by, moveIn(state)),
        spellSpan,
        action.joins ?? false,
      )
    case 'flip':
      return noteEdit(state, flipStems)
    case 'beamAsEighths':
      return commit(state, beamedAsEighths(draft, action, action.first, action.last), {
        layer: action.layer,
        voice: action.voice,
        caret: action.first,
        selection: null,
        struck: null,
      })
    case 'beam':
      return noteEdit(state, (d, l, w) => beamNotes(d, l, w, action.beam, action.turnsOn))
    case 'intoKey':
      return noteEdit(state, notesIntoKey)
    case 'invert':
      return noteEdit(state, invertNotes)
    case 'mapPitches':
      return noteEdit(state, (d, l, w) => mapPitchNotes(d, l, w, action.maps))
    case 'transformScale':
      return noteEdit(state, (d, l, w) => mapScaleNotes(d, l, w, action.from, action.to))
    case 'textBox':
      return noteEdit(state, (d, l, w) => toggleTextBox(d, l, w, state.voice), chosenSpan)
    case 'textFlag':
      return noteEdit(
        state,
        (d, l, w) => toggleTextFlag(d, l, w, action.flag, state.voice),
        chosenSpan,
      )
    case 'characterFlag':
      return noteEdit(
        state,
        (d, l, w) => toggleCharacterFlag(d, l, w, action.flag, state.voice),
        chosenSpan,
      )
    case 'paragraphStyle':
      return noteEdit(
        state,
        (d, l, w) => setParagraphStyle(d, l, w, action.style, state.voice),
        chosenSpan,
      )
    case 'textSystem':
      return noteEdit(state, (d, l, w) => toggleTextSystem(d, l, w, state.voice), chosenSpan)
    case 'rhythmSlash':
      return noteEdit(state, (d, l, w) => slashNotes(d, l, w, action.turnsOn))
    case 'notehead':
      return noteEdit(state, (d, l, w) => headNotes(d, l, w, action.head))
    case 'markSize':
      return noteEdit(state, (d, l, w) => sizeMarks(d, l, w, action.size))
    case 'fingerLook':
      return noteEdit(state, (d, l, w) => lookFingers(d, l, w, action.look))
    case 'fingerToAfter':
      return noteEdit(state, (d, l, w) => delaySubstitutions(d, l, w, action.after))
    case 'noteLevel':
      return noteEdit(state, (d, l, w) => levelNotes(d, l, w, action.level))
    case 'finalSpeed':
      return noteEdit(state, (d, l, w) => speedNotes(d, l, w, action.speed))
    case 'trillAccidental':
      return noteEdit(state, (d, l, w) => trillNotes(d, l, w, action.accidental))
    case 'fermataHold':
      return noteEdit(state, (d, l, w) => holdFermatas(d, l, w, action.hold))
    case 'ink':
      return noteEdit(state, (d, l, w) => inkNotes(d, l, w, action.ink))
    case 'pass':
      return noteEdit(state, (d, l, w) => passNotes(d, l, w, action.pass, action.turnsOn))
    case 'velocity':
      return noteEdit(
        state,
        (d, l, w) => velocityNotes(d, l, w, action.velocity),
        spellSpan,
        action.joins,
      )
    case 'flag':
      return noteEdit(state, (d, l, w) => flagNotes(d, l, w, action.flag, action.turnsOn))
    case 'spanFlag': {
      const flagged = spansFlagged(state, action.flag)
      return flagged === draft
        ? state
        : commit(state, flagged, { struck: null, selection: state.selection, mark: state.mark })
    }
    case 'requantize': {
      if (layer === 'chords') return state
      const span = state.selection ? selectionSpan(state.selection) : { from: 0, to: Infinity }
      const snapped = requantized(draft, layer, span, state.grid)
      return snapped === draft
        ? state
        : commit(state, snapped, { struck: null, selection: state.selection })
    }
    case 'regroup':
      return noteEdit(state, regroupNotes)
    case 'scale':
      return noteEdit(state, (d, l, w) => scaleNotes(d, l, w, action.by, action.about))
    case 'barLength':
      return barsResized(state, action.units)
    case 'barNumber':
      return commit(state, numberBar(draft, chosenBars(state).from, action.number), {
        selection: state.selection,
      })
    case 'noteSpacing':
      return commit(state, spaceNotes(draft, action.bar, action.spacing), {
        selection: state.selection,
      })
    case 'moveSystem':
      return commit(
        state,
        moveSystem(draft, action.bar, action.room),
        { selection: state.selection },
        action.joins ?? false,
      )
    case 'stepSystem': {
      const chosen = chosenBars(state).from
      const bar = action.starts.findLast((start) => start <= chosen) ?? 0
      const room = barsOf(draft)[bar]?.bar.systemRoom ?? 0
      return commit(state, moveSystem(draft, bar, room + action.by), { selection: state.selection })
    }
    case 'rehearsalMark':
      return commit(state, setRehearsal(draft, chosenBars(state).from, action.mark), {
        selection: state.selection,
      })
    case 'slashes':
      return noteEdit(state, (d, l) => fillSlashes(d, l, chosenBars(state)))
    case 'removeTime':
      return timeRemoved(state)
    case 'changeVoice':
      return changedVoice(state, action.to)
    case 'moveToStaff': {
      if (layer === 'chords') return state
      const next = movedToStaff(draft, layer, chosenSpan(state), action.by)
      if (next === draft) return state
      return commit(state, next, {
        struck: null,
        layer: staffBeside(draft, layer, chordSpan(state), action.by) ?? layer,
        selection: state.selection,
      })
    }
    case 'exchangeVoices':
      return layer !== 'chords'
        ? commit(state, exchangeVoices(draft, layer, chosenBars(state), action.pair), {
            struck: null,
            selection: state.selection,
          })
        : state
    case 'ossia': {
      if (!isHandLayer(layer)) return state
      const next = editOssia(draft, layer, chosenBars(state), action.edit)
      return next === draft
        ? state
        : commit(state, next, { struck: null, selection: state.selection })
    }
    case 'swapHands':
      return isHandLayer(layer)
        ? commit(state, swapHands(draft, chosenBars(state)), {
            struck: null,
            selection: state.selection,
          })
        : state
    case 'nameChords':
      return commit(state, nameChords(draft, chosenBars(state), action.everyBar), {
        struck: null,
        selection: state.selection,
      })
    case 'realize':
      return noteEdit(state, (d, l) => realizeChords(d, l, chosenBars(state)))
    case 'explode':
      return noteEdit(state, (d, l) => explodeNotes(d, l, chordSpan(state)))
    case 'implode':
      return noteEdit(state, (d, l) => implodeNotes(d, l, chordSpan(state)))
    case 'rotate':
      return noteEdit(state, (d, l, w) => rotateNotes(d, l, w, action.by))
    case 'retrograde':
      return noteEdit(state, retrogradeNotes)
    case 'cross':
      return layer === 'chords'
        ? state
        : commit(
            state,
            crossNotes(draft, layer, spellSpan(state), action.to),
            { struck: null, selection: state.selection },
            action.joins ?? false,
          )
    case 'fingers':
      return layer !== 'chords'
        ? commit(state, setFingers(draft, layer, fingerPlace(state), action.fingers), {
            struck: null,
          })
        : state
    case 'mark':
      return noteEdit(
        state,
        (d, l, w) => markNotes(d, l, w, action.mark, action.turnsOn, state.voice),
        (now) => markSpan(now, action.mark),
      )
    case 'clearArticulations':
      return noteEdit(state, clearArticulations, (now) => markSpan(now, { kind: 'articulation' }))
    case 'numeral':
      return noteEdit(state, (d, l, w) => toggleNumeral(d, l, w, state.voice), chosenSpan)
    case 'nashville':
      return noteEdit(state, (d, l, w) => toggleNashville(d, l, w, state.voice), chosenSpan)
    case 'tempoChange': {
      const { tempo, keepsWords } = action
      const at = action.at ?? chosenTick(state)
      if (tempo === null) return commit(state, setTempoAt(draft, at, null))
      if (at <= 0) return songTempo(state, { ...action, tempo })
      const was = keepsWords ? tempoChangeAt(draft, at) : undefined
      const { word, unit, text } = was ?? action
      const { to = was?.to, flags } = action
      return commit(
        state,
        setTempoAt(draft, at, { tempo, word, unit, text, to: to ?? undefined, flags }),
      )
    }
    case 'tempoFlag':
      return commit(state, flagTempoAt(draft, chosenTick(state), action.flag))
    case 'figures':
      return noteEdit(
        state,
        (d, l, w) => setFigures(d, l, w, action.text, state.voice, action.until),
        beatSpan,
      )
    case 'text':
      return noteEdit(
        state,
        (d, l, w) => setText(d, l, w, action.text, state.voice, action.runs),
        beatSpan,
      )
    case 'dynamics':
      return commit(state, dynamicsWritten(state, action.typed), {
        struck: null,
        selection: state.selection,
      })
    case 'line': {
      if (layer === 'chords') return state
      const { growing } = state
      if (growing && growing.layer === layer && growing.line === action.line)
        return action.turnsOn ? state : { ...state, growing: null, struck: null }
      const from = GROWING_LINES.includes(action.line) ? growFrom(state) : null
      if (from !== null)
        return { ...state, growing: { layer, from, line: action.line }, struck: null }
      return commit(state, lineOver(draft, layer, lineSpan(state), action.line, action.turnsOn), {
        struck: null,
        selection: state.selection,
      })
    }
    case 'chorus': {
      if (action.verse === undefined)
        return noteEdit(state, (d, l, w) => chorusToggled(d, l, w, action.turnsOn))
      const marked = chorusAt(draft, caret, action.verse, caretLine(draft, layer, state.voice))
      return marked === draft ? state : commit(state, marked, { struck: null })
    }
    case 'lyricVerse':
      return noteEdit(state, (d, l, w) => versesMoved(d, l, w, action.by))
    case 'interval':
      return noteEdit(state, (d, l, w) => addIntervals(d, l, w, action.intervals, action.base))
    case 'tie': {
      if (layer === 'chords') return state
      if (state.selection)
        return commit(state, tieNotes(draft, layer, selectionSpan(state.selection)), {
          struck: null,
        })
      const joined = tieNotes(draft, layer, caret)
      if (joined !== draft) return commit(state, joined, { struck: null })
      if (!state.caretShown) return state
      const held = tieOn(draft, layer, caret, stepOf(state))
      return commit(state, held.draft, {
        caret: state.caretLocked ? caret : held.end,
        struck: null,
      })
    }
    case 'verseText': {
      const written = setVerseText(
        draft,
        action.verse,
        action.text,
        caretLine(draft, layer, state.voice),
      )
      return written === draft ? state : commit(state, written, { struck: null })
    }
    case 'syllable':
      return singsHere(draft, layer)
        ? commit(
            state,
            setSyllable(
              draft,
              caret,
              action.verse,
              action.text,
              caretLine(draft, layer, state.voice),
            ),
            { struck: null },
          )
        : state
    case 'chord':
      return chordSet(state, action.chord)
    case 'stretchEnding': {
      const joins = action.joins ?? false
      const before = dragBase(state, joins)
      const stretched = stretchedEnding(before, action.bar, action.to)
      if (!stretched && !joins) return state
      return commit(state, stretched ?? before, { struck: null }, joins)
    }
    case 'moveClef': {
      const joins = action.joins ?? false
      const before = dragBase(state, joins)
      const moved = movedClef(before, action.staff, action.from, action.to)
      if (!moved && !joins) return state
      return commit(state, moved ?? before, { struck: null }, joins)
    }
    case 'moveSyllable': {
      const joins = action.joins ?? false
      const before = dragBase(state, joins)
      const line = caretLine(draft, layer, state.voice)
      const moved = movedSyllable(before, action.verse, action.from, action.to, line)
      const at = moved ? action.to : action.from
      if (!moved && !joins) return state
      return commit(state, moved ?? before, { caret: at, layer: line.layer, struck: null }, joins)
    }
    case 'moveChord': {
      const joins = action.joins ?? false
      const before = dragBase(state, joins)
      const moved = movedChord(before, action.from, action.to)
      if (!moved)
        return joins
          ? commit(state, before, { caret: action.from, layer: 'chords', struck: null }, true)
          : state
      return commit(state, moved, { caret: action.to, layer: 'chords', struck: null }, joins)
    }
    case 'take':
      return commit(
        state,
        writeTake(
          draft,
          barAt(draft, caret).start,
          action.parts,
          action.pedal,
          action.overdub ? overdubVoice(state.voice) : null,
        ),
        {
          struck: null,
        },
      )
    case 'bars':
      return barsEdited(state, action.edit)
    case 'barRest':
      return layer === 'chords' ? state : barsRested(state, layer)
    case 'barsBy':
      return action.count === 0 ? state : barsBy(state, action.count)
    case 'systemEnd': {
      if (hasFixedBars(state)) return state
      const moved = systemEndMoved(draft, action.move, action.from, action.next)
      return moved === draft ? state : commit(state, moved, { selection: null })
    }
    case 'lockSystems': {
      return commit(state, lockedSystems(draft, action.starts, state.layoutRef))
    }
    case 'insertBars':
      return barsInserted(state, action.place, action.count)
    case 'clip':
      return clipEdited(state, action.edit)
    case 'repeat':
      return repeated(state)
    case 'grid':
      return { ...state, grid: nextGrid(state.grid, action.direction) }
    case 'setGrid':
      return isGridStep(action.grid) ? { ...state, grid: action.grid } : state
    case 'markStep': {
      if (layer === 'chords') return state
      const chosen = chosenNotes(state)
      if (chosen.length === 0) return state
      const from = Math.min(...chosen.map((n) => n.startTick))
      const to = Math.max(...chosen.map((n) => n.startTick + n.durationTicks))
      const by = (action.ticks ?? state.grid) * action.direction
      const moved = movedByGrid(draft, layer, { from, to }, by, (n) => chosen.includes(n))
      if (!moved) return state
      const end = totalTicks(moved)
      const shift = ({ from: start, to: until }: TickSpan): TickSpan => {
        const length = until - start
        const at = Math.max(0, Math.min(start + by, end - length))
        return { from: at, to: at + length }
      }
      return commit(state, moved, {
        caret: caret + by,
        selection: state.selection
          ? {
              ...state.selection,
              anchor: shift(state.selection.anchor),
              head: shift(state.selection.head),
            }
          : null,
      })
    }
    case 'swap': {
      if (layer === 'chords') return state
      const swap = swapped(draft, layer, caret, action.direction)
      return swap
        ? commit(state, swap.draft, { caret: swap.tick, selection: null }, action.joins ?? false)
        : state
    }
    case 'copyTo':
      return copiedTo(state, action.tick, action.layer)
    case 'ending': {
      const bars = chosenBars(state)
      const run =
        endingAt(draft, bars.from).ending !== undefined && bars.from === bars.to
          ? endingBars(draft, bars.from)
          : bars
      return commit(state, setEnding(draft, run, action.ending))
    }
    case 'addEndings':
      return commit(state, addEndings(draft, chosenBars(state)))
    case 'barMarks':
      return commit(state, markBars(draft, chosenBars(state), action.choice, action.turnsOn))
    case 'midBarline':
      return commit(
        state,
        toggleMidBarline(draft, chosenTick(state), action.barline, action.turnsOn),
      )
    case 'clef':
      return commit(state, setClefIn(draft, action.bar, action.staff, action.clef, action.to))
    case 'sectionKind':
      return commit(state, setSectionKind(draft, action.section, action.kind))
    case 'sectionWords':
      return commit(state, setSectionWords(draft, action.section, action.words))
    case 'joinSection':
      return commit(state, joinSection(draft, action.section))
    case 'moveSection': {
      const joins = action.joins ?? false
      const before = dragBase(state, joins)
      const moved = moveSection(before, action.section, action.to)
      if (moved === before && !joins) return state
      return commit(state, moved, { struck: null }, joins)
    }
    case 'barKey':
      return commit(state, setBarKey(draft, action.bar, action.key))
    case 'time':
      return commit(state, setTime(draft, action.bar, action.time))
    case 'tempo': {
      const marked = setTempoMark(draft, action.mark, action.unit, action.text, action.to)
      const looked =
        action.look === undefined || action.look === openLook(state).tempoLook
          ? marked
          : {
              ...marked,
              layouts: withLayoutFormat(marked.layouts, state.layoutRef, {
                ...openFormat(state),
                tempoLook: action.look,
              }),
            }
      return looked === draft ? state : commit(state, looked)
    }
    case 'transpose':
      return commit(state, transpose(draft, action.semitones, action.applies, action.chosen))
    case 'accompany':
      return commit(state, accompany(draft, action.from, action.to, action.choice, action.patterns))
    case 'credits': {
      const title = songTitle(action.title) ?? draft.title
      let header = draft.header ?? {}
      for (const field of HEADER_FIELDS) {
        const text = action.header[field]
        if (text !== undefined) header = withHeaderLine(header, field, text)
      }
      if (action.endText !== undefined) header = withEndText(header, action.endText)
      const same =
        title === draft.title &&
        header.endText === draft.header?.endText &&
        HEADER_FIELDS.every((field) => header[field] === draft.header?.[field])
      if (same) return state
      const { header: _was, ...rest } = draft
      const named = title === undefined ? rest : { ...rest, title }
      return commit(state, Object.keys(header).length > 0 ? { ...named, header } : named)
    }
    case 'layout': {
      const of = action.of ?? state.layoutRef
      const layout = savedLayout(action.layout, formatKindOf(of))
      if (sameValue(layout ?? {}, formatOf(draft.layouts, of) ?? {})) return state
      const layouts = withLayoutFormat(draft.layouts, of, layout)
      return commit(state, { ...draft, layouts }, {}, action.joins ?? false)
    }
    case 'customLayout': {
      const layouts = withCustomLayout(draft.layouts, action.edit)
      if (sameValue(layouts, draft.layouts ?? {})) return state
      return commit(state, { ...draft, layouts })
    }
    case 'textStyles': {
      const styles = savedTextStyles(action.styles)
      if (sameValue(styles, draft.styles)) return state
      const { styles: _was, ...rest } = draft
      return commit(state, { ...rest, ...(styles ? { styles } : {}) })
    }
    case 'notation': {
      const notation = savedNotation(action.notation) ?? {}
      if (sameValue(notation, draft.notation)) return state
      return commit(state, { ...draft, notation }, {}, action.joins ?? false)
    }
    case 'playback': {
      const playback = savedPlayback(action.playback)
      if (sameValue(playback, draft.playback)) return state
      const { playback: _was, ...rest } = draft
      return commit(state, playback ? { ...rest, playback } : rest, {}, action.joins ?? false)
    }
    case 'undo':
    case 'redo':
      return undone(state, action.type)
    case 'undoTo':
      return undoneTo(state, action.steps)
    case 'chooseMark':
    case 'holdMark':
    case 'markHere':
    case 'marksOnly':
    case 'moveMark':
    case 'stretchMark':
    case 'intensity':
    case 'offsets':
    case 'moveToAllLayouts':
      return state
  }
}
