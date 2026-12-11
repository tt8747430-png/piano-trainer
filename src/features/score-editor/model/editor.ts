import {
  HEADER_FIELDS,
  savedLayout,
  songTitle,
  withEndText,
  withHeaderLine,
} from '@/entities/piece'
import { nameChords } from './named-chords'
import { markBars, numberBar, stretchedEnding } from './bar-marks'
import { movedClef, setClefIn } from './clefs'
import { shownRows, staffLeftFor } from './rows'
import { scaleNotes } from './scale'
import { chordSpan, explodeNotes, implodeNotes } from './explode'
import { isGridStep, movedByGrid, nextGrid, requantized } from './grid'
import { chosenNotes, chosenSpan, fingerPlace, shownValue, spellSpan, takenAway } from './chosen'
import { versesMoved } from './lyric-verses'
import { moveCaret, placeCaret, placed, selectionSpan, stepOf } from './caret-moves'
import { clipEdited, copiedTo, repeated } from './clip-edits'
import { singleStaff, staffPlace, ticksOf } from '@/shared/lib/notation'
import { chordNoteStep, staffStep, voiceStep } from './chord-note'
import { deleteChord, movedChord } from './chords'
import { midi, PIANO, type Midi, type Tick } from '@/shared/lib/music'
import { isHandLayer, lyricsLayer, type Draft, type Layer, type NoteLayer } from './draft'
import {
  barsCounted,
  barsBy,
  barsEdited,
  chordLooked,
  chordRenamed,
  chordRespelt,
  chordSet,
  chosenBars,
} from './form-edits'
import { lineEndMoved, setBarLengths } from './bars'
import { fillSlashes } from './slashes'
import { realizeChords } from './realize'
import { timeRemoved } from './remove-time'
import { commit, undone, undoneTo } from './history'
import { keyPlayed } from './keys-played'
import { editedInVoice, exchangeVoices, nextVoice, swapHands } from './voices'
import { positionsReset } from './reset-positions'
import { editOssia } from './ossia'
import { growFrom, GROWING_LINES, lineOver, lineSpan } from './lines'
import { movedSyllable, setSyllable, setVerseText, singsHere } from './lyrics'
import {
  clearArticulations,
  markNotes,
  mergePedalLines,
  setFigures,
  setTempoChange,
  setText,
  toggleTextBox,
  toggleTextSystem,
  toggleTextStyle,
  toggleNumeral,
  toggleNashville,
} from './marks'
import {
  copyMark,
  flipArticulations,
  flipSlur,
  flipTie,
  lineEndOf,
  markAnchor,
  marksLike,
  marksAt,
  marksIn,
  intensityStepped,
  markStep,
  moveMark,
  onsetNear,
  sameMark,
  stretchMark,
  nudgeable,
  nudged,
  placedMark,
  arched,
  slurEndRaised,
  tieEndRaised,
  beamEndRaised,
  stemLengthened,
  tupletSided,
  toggleHidden,
  unmark,
  type MarkRef,
} from './mark-edits'
import {
  backFrom,
  deleteNotes,
  editGraces,
  GRACE_EDITS,
  graceNotes,
  type GraceEdit,
  makeRoom,
  notesAt,
  respellNotes,
  courtesyNotes,
  removeAccidentals,
  splitNotes,
  meetNext,
  crossNotes,
  setDuration,
  setFingers,
  shiftNotes,
  stepNotes,
  invertNotes,
  notesIntoKey,
  retrogradeNotes,
  rotateNotes,
  steppedKey,
  tieNotes,
  tieOn,
  addInterval,
  toggleAccidental,
  toggleQuarterTone,
  toggleMicrotone,
  toggleNaturalSign,
  writeRest,
  clearUnder,
  withNotes,
} from './notes'
import { setTime } from './meters'
import {
  joinSection,
  moveSection,
  setSectionKey,
  setSectionKind,
  setSectionWords,
} from './sections'
import {
  addStaff,
  moveStaff,
  orderStaves,
  placeAfterMove,
  removeStaff,
  renameStaff,
  setStaffClef,
  setStaffInstrument,
} from './staves'
import { setKey, setTempo, setTempoMark, transpose } from './settings'
import { accompany } from './accompany'
import { nextMode, type EditorAction, type EditorState, type TickSpan } from './state'
import {
  beamNotes,
  flagNotes,
  flipStems,
  headNotes,
  inkNotes,
  holdFermatas,
  trillNotes,
  speedNotes,
  levelNotes,
  sizeMarks,
  regroupNotes,
  slashNotes,
  stemsTo,
} from './stems'
import { passNotes } from './passes'
import { swapped } from './swap'
import { writeTake } from './take-edits'
import { barAt, barsOf, keyAt, totalTicks } from './timeline'
import { withRatio } from './ratios'
import { NOTE_VALUES, toggledDot, toggledTuplet, withValue, type ChosenValue } from './values'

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
  if (state.layer === 'chords' || chosenNotes(state).length === 0)
    return { ...state, value, struck: null }
  const ticks = ticksOf(value, state.draft.meter)
  const onsets = new Set(chosenNotes(state).map((n) => n.startTick))
  const set = withRatio(
    setDuration(state.draft, state.layer, chosenSpan(state), ticks),
    state.layer,
    [...onsets],
    value,
  )
  const group = value.tuplet && onsets.size === 1 ? ticks * value.tuplet.num : 0
  const filled =
    group > ticks
      ? withNotes(
          set,
          state.layer,
          clearUnder(
            set,
            state.layer,
            state.caret + ticks,
            Math.min(state.caret + group, totalTicks(set)),
          ),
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

const ON_GRACE: ReadonlySet<EditorAction['type']> = new Set([
  'step',
  'shift',
  'accidental',
  'respell',
  'key',
  'delete',
  'grace',
])

function graceEdited(state: EditorState, action: EditorAction): EditorState | null {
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
      return edited(GRACE_EDITS.respell())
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
  'redo',
  'delete',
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

export function reduce(state: EditorState, action: EditorAction): EditorState {
  const next = reduceChosen(state, action)
  return next.growing && ENDS_GROWING.has(action.type) ? { ...next, growing: null } : next
}

function reduceChosen(state: EditorState, action: EditorAction): EditorState {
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
    const placed = noted(
      { ...state, mark: null },
      {
        type: 'place',
        tick: markAnchor(state.draft, action.mark),
        layer: action.mark.layer,
      },
    )
    return { ...placed, mark: action.mark, moreMarks: [] }
  }
  const mark = state.mark
  if (
    mark &&
    state.moreMarks.length > 0 &&
    action.type !== 'delete' &&
    action.type !== 'selectMore' &&
    action.type !== 'offsets'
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
      const before = joins ? (state.past.at(-1)?.draft ?? state.draft) : state.draft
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
      const before = joins ? (state.past.at(-1)?.draft ?? state.draft) : state.draft
      const stretched = stretchMark(before, { ...mark, tick: action.from }, action.end, action.to)
      if (stretched.draft === before && !joins) return state
      return commit(
        state,
        stretched.draft,
        {
          mark: { ...mark, tick: stretched.tick },
          caret: action.to,
          layer: mark.layer,
          struck: null,
        },
        joins,
      )
    }
    case 'arch': {
      const shaped = arched(state.draft, mark, action.depth)
      return shaped === state.draft && !action.joins
        ? state
        : commit(state, shaped, { mark, struck: null }, action.joins ?? false)
    }
    case 'slurEnd': {
      const raised = mark.kind.startsWith('tie')
        ? tieEndRaised(state.draft, mark, action.end, action.by)
        : slurEndRaised(state.draft, mark, action.end, action.by)
      return raised === state.draft && !action.joins
        ? state
        : commit(state, raised, { mark, struck: null }, action.joins ?? false)
    }
    case 'placeMark': {
      const joins = action.joins ?? false
      const before = joins ? (state.past.at(-1)?.draft ?? state.draft) : state.draft
      const moved = placedMark(before, mark, action.along, action.by)
      if (moved === before && !joins) return state
      return commit(state, moved, { mark, struck: null }, joins)
    }
    case 'nudge':
    case 'resetPosition':
    case 'step':
    case 'shift': {
      if (!nudgeable(mark)) return noted({ ...state, mark: null }, action)
      const by =
        action.type === 'nudge'
          ? action.by
          : action.type === 'step'
            ? action.steps
            : action.type === 'shift'
              ? Math.sign(action.semitones) * (Math.abs(action.semitones) >= 12 ? 4 : 1)
              : null
      const moved = nudged(state.draft, mark, by)
      return moved === state.draft ? state : commit(state, moved, { mark, struck: null })
    }
    case 'offsets': {
      const moved = action.moves.reduce(
        (draft, { mark: each, by }) => nudged(draft, each, by),
        state.draft,
      )
      return moved === state.draft ? state : commit(state, moved, { mark, struck: null })
    }
    case 'intensity': {
      const stepped = intensityStepped(state.draft, mark, action.direction)
      return stepped === state.draft ? state : commit(state, stepped, { mark, struck: null })
    }
    case 'hide': {
      const hidden = toggleHidden(state.draft, mark)
      return hidden === state.draft ? state : commit(state, hidden, { mark, struck: null })
    }
    case 'flip': {
      const side = mark.curve === 'above' ? 'below' : 'above'
      const flipped =
        mark.kind === 'slur'
          ? flipSlur(state.draft, mark, side)
          : mark.kind.startsWith('tie')
            ? flipTie(state.draft, mark, side)
            : flipArticulations(state.draft, mark, side)
      return flipped === state.draft
        ? state
        : commit(state, flipped, { mark: { ...mark, curve: side }, struck: null })
    }
    case 'repeat': {
      const to = markStep(state.draft, mark, 1)
      return to === null ? state : markCopied(state, mark, to)
    }
    case 'copyTo': {
      if (mark.kind === 'pedal' && action.layer !== mark.layer)
        return noted({ ...state, mark: null }, action)
      const to = onsetNear(state.draft, action.layer, action.tick)
      return to === null ? state : markCopied(state, mark, to, action.layer)
    }
    case 'markStep': {
      const to = markStep(state.draft, mark, action.direction)
      return to === null ? state : reduce(state, { type: 'moveMark', from: mark.tick, to })
    }
    case 'lengthen': {
      const last = lineEndOf(state.draft, mark)
      if (last === null || action.joins) return noted({ ...state, mark: null }, action)
      const to = markStep(state.draft, { ...mark, tick: last }, action.steps > 0 ? 1 : -1)
      return to === null
        ? state
        : reduce(state, { type: 'stretchMark', from: mark.tick, end: 'end', to })
    }
    case 'chordNote':
      return chordNoteStep(state, action.direction)
    case 'deselect':
      return { ...state, mark: null }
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

function noted(state: EditorState, action: EditorAction): EditorState {
  if (!state.grace) return voiced(state, action)
  if (action.type === 'deselect') return { ...state, grace: false }
  const onGrace = graceEdited(state, action)
  if (onGrace) return onGrace
  const next = voiced(state, action)
  if (action.type === 'undo' || action.type === 'redo') return next
  const kept = ON_GRACE.has(action.type) || (action.type === 'place' && action.grace === true)
  return next.grace && !kept ? { ...next, grace: false } : next
}

const voiced = (state: EditorState, action: EditorAction): EditorState =>
  editedInVoice(state, action, reduced)

function reduced(state: EditorState, action: EditorAction): EditorState {
  const { draft, layer, caret } = state
  switch (action.type) {
    case 'layer':
      return {
        ...state,
        layer: action.layer,
        caret: placed(draft, action.layer, caret),
        selection: null,
        chordNote: null,
        struck: null,
      }
    case 'value':
      return valueChosen(
        state,
        withValue(shownValue(state) ?? state.value, action.value, draft.meter),
      )
    case 'lengthen': {
      const shown = shownValue(state) ?? state.value
      const at = NOTE_VALUES.indexOf(shown.value)
      const next = NOTE_VALUES[Math.min(Math.max(at - action.steps, 0), NOTE_VALUES.length - 1)]
      return next === undefined || next === shown.value
        ? state
        : valueChosen(state, withValue(shown, next, draft.meter), action.joins ?? false)
    }
    case 'dot':
    case 'tuplet': {
      const shown = shownValue(state) ?? state.value
      const value =
        action.type === 'dot'
          ? toggledDot(shown, draft.meter, action.dots)
          : toggledTuplet(shown, action.num, draft.meter, action.numbase)
      return value === shown ? state : valueChosen(state, value)
    }
    case 'insertScope':
      return { ...state, insertScope: state.insertScope === 'voice' ? 'global' : 'voice' }
    case 'addOnDrag':
      return { ...state, addOnDrag: !state.addOnDrag }
    case 'mergePedals': {
      const span = state.selection ? selectionSpan(state.selection) : { from: 0, to: Infinity }
      const merged = mergePedalLines(draft, span.from, span.to)
      return merged === draft ? state : commit(state, merged, { selection: state.selection })
    }
    case 'bothStaves':
      return { ...state, bothStaves: !state.bothStaves }
    case 'lockCaret':
      return { ...state, caretLocked: !state.caretLocked }
    case 'mode':
      return { ...state, mode: action.mode ?? nextMode(state.mode), struck: null }
    case 'voice':
      return isHandLayer(layer)
        ? { ...state, voice: nextVoice(draft.hands[layer], state.voice), struck: null }
        : state
    case 'move':
      return moveCaret(state, action.by, action.direction, action.extend ?? false)
    case 'place': {
      const placed = placeCaret(
        state,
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
    case 'selectMore': {
      if (state.chordNote !== null) return { ...state, chordNote: null }
      const span = state.selection ? selectionSpan(state.selection) : { from: caret, to: caret + 1 }
      const first = barAt(draft, span.from)
      const last = barAt(draft, Math.max(span.from, span.to - 1))
      const bars = { from: first.start, to: last.start + last.bar.ticks }
      if (bars.from === span.from && bars.to === span.to) return state
      return {
        ...state,
        selection: { anchor: bars, head: bars },
        caret: bars.from,
        chordNote: null,
      }
    }
    case 'selectAll': {
      const whole = { from: 0, to: totalTicks(draft) }
      return whole.to === 0
        ? state
        : { ...state, selection: { anchor: whole, head: whole }, caret: 0, chordNote: null }
    }
    case 'deselect':
      return state.selection === null && state.chordNote === null
        ? state
        : { ...state, selection: null, chordNote: null }
    case 'chordNote':
      return chordNoteStep(state, action.direction)
    case 'staff':
      return staffStep(state, action.direction)
    case 'voiceStep':
      return voiceStep(state, action.direction)
    case 'key': {
      const played = grown(state, keyPlayed(state, action.key, action.time, action.together))
      return state.caretLocked && played.layer === layer ? { ...played, caret } : played
    }
    case 'rest': {
      if (layer === 'chords') return state
      if (state.selection) {
        const span = selectionSpan(state.selection)
        return commit(state, deleteNotes(draft, layer, span), {
          caret: span.from,
          selection: state.selection,
          struck: null,
        })
      }
      const room =
        state.mode === 'insert'
          ? makeRoom(draft, layer, caret, stepOf(state), state.insertScope === 'global')
          : draft
      const result = writeRest(room, layer, caret, stepOf(state))
      return commit(state, result.draft, {
        caret: state.caretLocked ? caret : result.end,
        struck: null,
      })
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
        const at = action.back ? backFrom(draft, layer, caret) : caret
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
      const instrument = {
        ...(action.name === undefined ? {} : { name: action.name }),
        ...(action.transposition ? { transposition: action.transposition } : {}),
      }
      const upper = addStaff(draft, action.place, {
        ...instrument,
        ...(action.clef === undefined ? {} : { clef: action.clef }),
      })
      const next =
        action.lower === undefined
          ? upper
          : addStaff(upper, Math.max(0, Math.min(action.place, draft.staves.length)) + 1, {
              ...instrument,
              clef: action.lower,
            })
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
      const next = Array.from({ length: action.count ?? 1 }).reduce<Draft>(
        (left) => removeStaff(left, action.place),
        draft,
      )
      if (next === draft) return state
      return commit(state, next, {
        layer: rowAfterRemoving(next, layer, action.place),
        selection: null,
        chordNote: null,
        struck: null,
      })
    }
    case 'renameStaff':
      return commit(state, renameStaff(draft, action.place, action.name))
    case 'moveStaff': {
      const next = moveStaff(draft, action.from, action.to)
      if (next === draft) return state
      const kept =
        layer === 'chords' || isHandLayer(layer)
          ? layer
          : singleStaff(placeAfterMove(staffPlace(layer), action.from, action.to))
      return commit(state, next, { layer: kept, selection: null, chordNote: null, struck: null })
    }
    case 'orderStaves': {
      const next = orderStaves(draft, action.order)
      if (next === draft) return state
      const kept =
        layer === 'chords' || isHandLayer(layer)
          ? layer
          : singleStaff(action.order.indexOf(staffPlace(layer)))
      return commit(state, next, { layer: kept, selection: null, chordNote: null, struck: null })
    }
    case 'staffInstrument':
      return commit(
        state,
        setStaffInstrument(draft, action.place, {
          ...(action.name === undefined ? {} : { name: action.name }),
          clef: action.clef,
        }),
      )
    case 'piano': {
      if (draft.leadSheet === action.hidden || (action.hidden && draft.staves.length === 0))
        return state
      const next = { ...draft, leadSheet: action.hidden }
      const leaves = action.hidden && isHandLayer(layer)
      return commit(state, next, leaves ? { layer: staffLeftFor(next), struck: null } : {})
    }
    case 'shift':
      return layer === 'chords'
        ? state
        : commit(state, shiftNotes(draft, layer, chosenSpan(state), action.semitones), {
            struck: null,
            selection: state.selection,
            ...movedNote(state, (key) => {
              const moved = key + action.semitones
              return moved < PIANO.from || moved > PIANO.to ? key : midi(moved)
            }),
          })
    case 'accidental': {
      if (layer === 'chords') return state
      const next = toggleAccidental(draft, layer, spellSpan(state), action.accidental)
      return commit(state, next, {
        struck: null,
        selection: state.selection,
        ...accidentalMoved(state, next),
      })
    }
    case 'quarterTone': {
      if (layer === 'chords') return state
      const next = toggleQuarterTone(draft, layer, spellSpan(state), action.accidental)
      return commit(state, next, {
        struck: null,
        selection: state.selection,
        ...accidentalMoved(state, next),
      })
    }
    case 'naturalSign': {
      if (layer === 'chords') return state
      const next = toggleNaturalSign(draft, layer, spellSpan(state), action.sign)
      return commit(state, next, {
        struck: null,
        selection: state.selection,
        ...accidentalMoved(state, next),
      })
    }
    case 'microtone': {
      if (layer === 'chords') return state
      const next = toggleMicrotone(draft, layer, spellSpan(state), action.accidental)
      return commit(state, next, {
        struck: null,
        selection: state.selection,
        ...accidentalMoved(state, next),
      })
    }
    case 'grace': {
      if (layer === 'chords') return state
      const graced = graceNotes(draft, layer, chosenSpan(state), action.kind)
      return commit(state, graced.draft, {
        struck: null,
        selection: state.selection,
        grace: graced.on,
      })
    }
    case 'respell':
      return layer === 'chords'
        ? chordRespelt(state)
        : commit(state, respellNotes(draft, layer, spellSpan(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'renameChord':
      return layer === 'chords' ? chordRenamed(state) : state
    case 'chordLook':
      return layer === 'chords' ? chordLooked(state, action.look) : state
    case 'scissors': {
      if (layer === 'chords') return state
      const ticks = ticksOf(state.value, draft.meter)
      const next = splitNotes(draft, layer, spellSpan(state), ticks, action.every === true)
      return commit(state, next, { struck: null, selection: state.selection })
    }
    case 'meetNext': {
      if (layer === 'chords') return state
      const next = meetNext(draft, layer, spellSpan(state), action.fit)
      return commit(state, next, { struck: null, selection: state.selection })
    }
    case 'removeAccidentals': {
      if (layer === 'chords') return state
      const next = removeAccidentals(draft, layer, spellSpan(state))
      return commit(state, next, {
        struck: null,
        selection: state.selection,
        ...accidentalMoved(state, next),
      })
    }
    case 'courtesy':
      return layer === 'chords'
        ? state
        : commit(state, courtesyNotes(draft, layer, spellSpan(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'hide':
      return layer === 'chords' ? chordLooked(state, 'hidden') : state
    case 'nudge':
    case 'placeMark':
    case 'arch':
    case 'slurEnd':
      return state
    case 'resetPosition': {
      const reset = positionsReset(draft, chosenBars(state))
      return reset === draft
        ? state
        : commit(state, reset, { struck: null, selection: state.selection })
    }
    case 'stem':
      return layer === 'chords'
        ? state
        : commit(state, stemsTo(draft, layer, spellSpan(state), action.side), {
            struck: null,
            selection: state.selection,
          })
    case 'tupletSide':
      return layer === 'chords'
        ? state
        : commit(state, tupletSided(draft, layer, caret, action.side), {
            struck: null,
            selection: state.selection,
          })
    case 'beamEnd': {
      const raised = beamEndRaised(draft, action.layer, action.tick, action.end, action.by)
      return raised === draft && !action.joins
        ? state
        : commit(state, raised, { struck: null, selection: state.selection }, action.joins ?? false)
    }
    case 'stemLength':
      return layer === 'chords'
        ? state
        : commit(
            state,
            stemLengthened(draft, layer, caret, action.by),
            { struck: null, selection: state.selection },
            action.joins ?? false,
          )
    case 'flip':
      return layer === 'chords'
        ? state
        : commit(state, flipStems(draft, layer, spellSpan(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'beam':
      return layer === 'chords'
        ? state
        : commit(state, beamNotes(draft, layer, spellSpan(state), action.beam), {
            struck: null,
            selection: state.selection,
          })
    case 'intoKey':
      return layer === 'chords'
        ? state
        : commit(state, notesIntoKey(draft, layer, spellSpan(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'invert':
      return layer === 'chords'
        ? state
        : commit(state, invertNotes(draft, layer, spellSpan(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'textBox':
      return layer === 'chords'
        ? state
        : commit(state, toggleTextBox(draft, layer, chosenSpan(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'textStyle':
      return layer === 'chords'
        ? state
        : commit(state, toggleTextStyle(draft, layer, chosenSpan(state), action.style), {
            struck: null,
            selection: state.selection,
          })
    case 'textSystem':
      return layer === 'chords'
        ? state
        : commit(state, toggleTextSystem(draft, layer, chosenSpan(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'rhythmSlash':
      return layer === 'chords'
        ? state
        : commit(state, slashNotes(draft, layer, spellSpan(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'notehead':
      return layer === 'chords'
        ? state
        : commit(state, headNotes(draft, layer, spellSpan(state), action.head), {
            struck: null,
            selection: state.selection,
          })
    case 'markSize':
      return layer === 'chords'
        ? state
        : commit(state, sizeMarks(draft, layer, spellSpan(state), action.size), {
            struck: null,
            selection: state.selection,
          })
    case 'noteLevel':
      return layer === 'chords'
        ? state
        : commit(state, levelNotes(draft, layer, spellSpan(state), action.level), {
            struck: null,
            selection: state.selection,
          })
    case 'finalSpeed':
      return layer === 'chords'
        ? state
        : commit(state, speedNotes(draft, layer, spellSpan(state), action.speed), {
            struck: null,
            selection: state.selection,
          })
    case 'trillAccidental':
      return layer === 'chords'
        ? state
        : commit(state, trillNotes(draft, layer, spellSpan(state), action.accidental), {
            struck: null,
            selection: state.selection,
          })
    case 'fermataHold':
      return layer === 'chords'
        ? state
        : commit(state, holdFermatas(draft, layer, spellSpan(state), action.hold), {
            struck: null,
            selection: state.selection,
          })
    case 'ink':
      return layer === 'chords'
        ? state
        : commit(state, inkNotes(draft, layer, spellSpan(state), action.ink), {
            struck: null,
            selection: state.selection,
          })
    case 'pass':
      return layer === 'chords'
        ? state
        : commit(state, passNotes(draft, layer, spellSpan(state), action.pass), {
            struck: null,
            selection: state.selection,
          })
    case 'flag':
      return layer === 'chords'
        ? state
        : commit(state, flagNotes(draft, layer, spellSpan(state), action.flag), {
            struck: null,
            selection: state.selection,
          })
    case 'requantize': {
      if (layer === 'chords') return state
      const span = state.selection ? selectionSpan(state.selection) : { from: 0, to: Infinity }
      const snapped = requantized(draft, layer, span, state.grid)
      return snapped === draft
        ? state
        : commit(state, snapped, { struck: null, selection: state.selection })
    }
    case 'regroup':
      return layer === 'chords'
        ? state
        : commit(state, regroupNotes(draft, layer, spellSpan(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'scale':
      return layer === 'chords'
        ? state
        : commit(state, scaleNotes(draft, layer, spellSpan(state), action.by), {
            struck: null,
            selection: state.selection,
          })
    case 'barLength':
      return commit(state, setBarLengths(draft, chosenBars(state), action.units), {
        selection: state.selection,
      })
    case 'barNumber':
      return commit(state, numberBar(draft, chosenBars(state).from, action.number), {
        selection: state.selection,
      })
    case 'slashes':
      return layer === 'chords'
        ? state
        : commit(state, fillSlashes(draft, layer, chosenBars(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'removeTime':
      return timeRemoved(state)
    case 'exchangeVoices':
      return isHandLayer(layer)
        ? commit(state, exchangeVoices(draft, layer, chosenBars(state)), {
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
      return layer === 'chords'
        ? state
        : commit(state, realizeChords(draft, layer, chosenBars(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'explode':
      return layer === 'chords'
        ? state
        : commit(state, explodeNotes(draft, layer, chordSpan(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'implode':
      return layer === 'chords'
        ? state
        : commit(state, implodeNotes(draft, layer, chordSpan(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'rotate':
      return layer === 'chords'
        ? state
        : commit(state, rotateNotes(draft, layer, spellSpan(state), action.by), {
            struck: null,
            selection: state.selection,
          })
    case 'retrograde':
      return layer === 'chords'
        ? state
        : commit(state, retrogradeNotes(draft, layer, spellSpan(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'cross':
      return isHandLayer(layer)
        ? commit(
            state,
            crossNotes(draft, layer, spellSpan(state), action.to),
            { struck: null, selection: state.selection },
            action.joins ?? false,
          )
        : state
    case 'fingers':
      return isHandLayer(layer)
        ? commit(
            state,
            setFingers(draft, layer, fingerPlace(state), action.fingers, action.swaps),
            {
              struck: null,
            },
          )
        : state
    case 'mark': {
      if (layer === 'chords') return state
      return commit(state, markNotes(draft, layer, chosenSpan(state), action.mark), {
        struck: null,
        selection: state.selection,
      })
    }
    case 'clearArticulations': {
      if (layer === 'chords') return state
      return commit(state, clearArticulations(draft, layer, chosenSpan(state)), {
        struck: null,
        selection: state.selection,
      })
    }
    case 'numeral':
    case 'nashville':
    case 'tempoChange':
    case 'figures':
    case 'text': {
      if (layer === 'chords') return state
      const span = chosenSpan(state)
      const next =
        action.type === 'numeral'
          ? toggleNumeral(draft, layer, span)
          : action.type === 'nashville'
            ? toggleNashville(draft, layer, span)
            : action.type === 'tempoChange'
              ? setTempoChange(draft, layer, span, action.tempo, action.word)
              : action.type === 'figures'
                ? setFigures(draft, layer, span, action.text)
                : setText(draft, layer, span, action.text)
      return commit(state, next, { struck: null, selection: state.selection })
    }
    case 'line': {
      if (layer === 'chords') return state
      const { growing } = state
      if (growing && growing.layer === layer && growing.line === action.line)
        return { ...state, growing: null, struck: null }
      const from = GROWING_LINES.includes(action.line) ? growFrom(state) : null
      if (from !== null)
        return { ...state, growing: { layer, from, line: action.line }, struck: null }
      return commit(state, lineOver(draft, layer, lineSpan(state), action.line), {
        struck: null,
        selection: state.selection,
      })
    }
    case 'lyricVerse':
      return layer === 'chords'
        ? state
        : commit(state, versesMoved(draft, layer, spellSpan(state), action.by), {
            struck: null,
            selection: state.selection,
          })
    case 'interval':
      return layer === 'chords'
        ? state
        : commit(state, addInterval(draft, layer, spellSpan(state), action.steps), {
            struck: null,
            selection: state.selection,
          })
    case 'tie': {
      if (layer === 'chords') return state
      if (state.selection)
        return commit(state, tieNotes(draft, layer, selectionSpan(state.selection)), {
          struck: null,
        })
      const joined = tieNotes(draft, layer, caret)
      if (joined !== draft) return commit(state, joined, { struck: null })
      const held = tieOn(draft, layer, caret, stepOf(state))
      return commit(state, held.draft, { caret: held.end, struck: null })
    }
    case 'verseText': {
      const written = setVerseText(draft, action.verse, action.text)
      return written === draft ? state : commit(state, written, { struck: null })
    }
    case 'syllable':
      return singsHere(draft, layer)
        ? commit(state, setSyllable(draft, caret, action.verse, action.text), { struck: null })
        : state
    case 'chord':
      return chordSet(state, action.chord)
    case 'stretchEnding': {
      const joins = action.joins ?? false
      const before = joins ? (state.past.at(-1)?.draft ?? draft) : draft
      const stretched = stretchedEnding(before, action.bar, action.to)
      if (!stretched && !joins) return state
      return commit(state, stretched ?? before, { struck: null }, joins)
    }
    case 'moveClef': {
      const joins = action.joins ?? false
      const before = joins ? (state.past.at(-1)?.draft ?? draft) : draft
      const moved = movedClef(before, action.hand, action.from, action.to)
      if (!moved && !joins) return state
      return commit(state, moved ?? before, { struck: null }, joins)
    }
    case 'moveSyllable': {
      const joins = action.joins ?? false
      const before = joins ? (state.past.at(-1)?.draft ?? draft) : draft
      const moved = movedSyllable(before, action.verse, action.from, action.to)
      const at = moved ? action.to : action.from
      if (!moved && !joins) return state
      return commit(
        state,
        moved ?? before,
        { caret: at, layer: lyricsLayer(draft), struck: null },
        joins,
      )
    }
    case 'moveChord': {
      const joins = action.joins ?? false
      const before = joins ? (state.past.at(-1)?.draft ?? draft) : draft
      const moved = movedChord(before, action.from, action.to)
      if (!moved)
        return joins
          ? commit(state, before, { caret: action.from, layer: 'chords', struck: null }, true)
          : state
      return commit(state, moved.draft, { caret: moved.at, layer: 'chords', struck: null }, joins)
    }
    case 'take':
      return commit(
        state,
        writeTake(draft, barAt(draft, caret).start, action.parts, action.pedal, action.overdub),
        {
          struck: null,
        },
      )
    case 'bars':
      return barsEdited(state, action.edit)
    case 'barsBy':
      return action.count === 0 ? state : barsBy(state, action.count)
    case 'lineEnd': {
      const moved = lineEndMoved(draft, action.move, action.from, action.next)
      return moved === draft ? state : commit(state, moved, { selection: null })
    }
    case 'barCount':
      return barsCounted(state, action.count)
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
      const moved = movedByGrid(draft, layer, { from, to }, by)
      if (!moved) return state
      const shift = (span: TickSpan): TickSpan => ({ from: span.from + by, to: span.to + by })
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
    case 'barMarks':
      return commit(state, markBars(draft, chosenBars(state), action.choice))
    case 'clef':
      return commit(
        state,
        isHandLayer(action.staff)
          ? setClefIn(draft, action.bar, action.staff, action.clef, action.to)
          : setStaffClef(draft, staffPlace(action.staff), action.clef),
      )
    case 'sectionKind':
      return commit(state, setSectionKind(draft, action.section, action.kind))
    case 'sectionWords':
      return commit(state, setSectionWords(draft, action.section, action.words))
    case 'joinSection':
      return commit(state, joinSection(draft, action.section))
    case 'moveSection': {
      const joins = action.joins ?? false
      const before = joins ? (state.past.at(-1)?.draft ?? draft) : draft
      const moved = moveSection(before, action.section, action.to)
      if (moved === before && !joins) return state
      return commit(state, moved, { struck: null }, joins)
    }
    case 'sectionKey': {
      const section = barsOf(draft)[action.bar]?.section ?? 0
      return commit(state, setSectionKey(draft, section, action.key))
    }
    case 'time': {
      const section = barsOf(draft)[action.bar]?.section ?? 0
      return commit(state, setTime(draft, section, action.time))
    }
    case 'settings': {
      let next = draft
      if (action.key) next = setKey(next, action.key)
      if (action.tempo !== undefined) next = setTempo(next, action.tempo)
      return commit(state, next)
    }
    case 'tempo': {
      const marked = setTempoMark(draft, action.mark, action.unit, action.text, action.to)
      const looked =
        action.look === undefined || action.look === (draft.layout?.tempoLook ?? 'mark')
          ? marked
          : { ...marked, layout: { ...marked.layout, tempoLook: action.look } }
      return looked === draft ? state : commit(state, looked)
    }
    case 'transpose':
      return commit(state, transpose(draft, action.semitones, action.applies))
    case 'accompany':
      return commit(state, accompany(draft, action.from, action.to, action.choice, action.book))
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
      const layout = savedLayout(action.layout)
      if (JSON.stringify(layout ?? {}) === JSON.stringify(draft.layout ?? {})) return state
      const { layout: _was, ...rest } = draft
      return commit(state, layout ? { ...rest, layout } : rest, {}, action.joins ?? false)
    }
    case 'undo':
    case 'redo':
      return undone(state, action.type)
    case 'undoTo':
      return undoneTo(state, action.steps)
    case 'chooseMark':
    case 'markHere':
    case 'marksOnly':
    case 'moveMark':
    case 'stretchMark':
    case 'intensity':
    case 'offsets':
      return state
  }
}
