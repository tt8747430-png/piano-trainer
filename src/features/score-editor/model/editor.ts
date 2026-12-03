import { HEADER_FIELDS, savedLayout, songTitle, withHeaderLine } from '@/entities/piece'
import { addNoteKey } from './add-note'
import { markBars } from './bar-marks'
import { setClefIn } from './clefs'
import { shownRows, staffLeftFor } from './rows'
import { chosenNotes, chosenSpan, fingerPlace, shownValue, spellSpan, takenAway } from './chosen'
import { moveCaret, placeCaret, placed, selectionSpan, stepOf } from './caret-moves'
import { clipEdited, repeated } from './clip-edits'
import { singleStaff, staffPlace, ticksOf } from '@/shared/lib/notation'
import { chordNoteStep } from './chord-note'
import { deleteChord } from './chords'
import { midi, PIANO, type Midi } from '@/shared/lib/music'
import { isHandLayer, type Draft, type Layer } from './draft'
import { barsCounted, barsEdited, chordSet, chosenBars } from './form-edits'
import { commit, undone } from './history'
import { keyPlayed } from './keys-played'
import { editedInVoice } from './voices'
import { lineOver, lineSpan } from './lines'
import { setSyllable, singsHere } from './lyrics'
import { markNotes, setTempoChange, setText, toggleNumeral } from './marks'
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
  crossNotes,
  setDuration,
  setFingers,
  shiftNotes,
  stepNotes,
  steppedKey,
  tieNotes,
  tieOn,
  addInterval,
  toggleAccidental,
  writeRest,
} from './notes'
import { setTime } from './meters'
import { joinSection, setSectionKey, setSectionKind } from './sections'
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
import { nextMode, type EditorAction, type EditorState } from './state'
import { writeTake } from './take-edits'
import { barAt, barsOf, keyAt, totalTicks } from './timeline'
import { toggledDot, toggledTuplet, withValue, type ChosenValue } from './values'

/**
 * Where the caret goes once the single staff at `place` is taken away (ADR 0097): from it, to the
 * staff that was under it (the piano's upper staff under the last), else the one over it; from a
 * staff under it, up with that staff; elsewhere, where it was.
 */
function rowAfterRemoving(next: Draft, layer: Layer, place: number): Layer {
  if (layer === 'chords' || isHandLayer(layer)) return layer
  const at = staffPlace(layer)
  if (at > place) return singleStaff(at - 1)
  if (at < place) return layer
  const staves = shownRows(next).filter((row) => row !== 'chords')
  return staves[place] ?? staves.at(-1) ?? staffLeftFor(next)
}

/** The chord's one note chosen, moved by `move` (null where it went past the piano's ends). */
function movedNote(state: EditorState, move: (key: Midi) => Midi | null): Partial<EditorState> {
  if (state.chordNote === null) return {}
  return { chordNote: move(state.chordNote) }
}

/**
 * A value chosen in the palette: the notes chosen made that long, else the next
 * note's; either way the value the next note is written as.
 */
function valueChosen(state: EditorState, value: ChosenValue): EditorState {
  if (state.layer === 'chords' || chosenNotes(state).length === 0)
    return { ...state, value, struck: null }
  const ticks = ticksOf(value, state.draft.meter)
  return commit(state, setDuration(state.draft, state.layer, chosenSpan(state), ticks), {
    value,
    struck: null,
    selection: state.selection,
  })
}

/** The chord's one note chosen, where a sign moved it: the note of its letter at the caret in `next`. */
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

/** The actions that edit the grace notes chosen in place of their notes (`grace`). */
const ON_GRACE: ReadonlySet<EditorAction['type']> = new Set([
  'step',
  'shift',
  'accidental',
  'respell',
  'key',
  'delete',
  'grace',
])

/**
 * A pitch edit on the grace notes chosen (`grace`), as it would be on their notes; null for an
 * action that is no grace note's.
 */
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

/**
 * The editor's state after an action. While the grace notes are chosen (`grace`), the pitch edits
 * act on them; Escape, or any other action, goes back to their notes.
 */
export function reduce(state: EditorState, action: EditorAction): EditorState {
  if (!state.grace) return voiced(state, action)
  if (action.type === 'deselect') return { ...state, grace: false }
  const onGrace = graceEdited(state, action)
  if (onGrace) return onGrace
  const next = voiced(state, action)
  // Undo and redo bring back whether the grace notes were chosen with their step.
  if (action.type === 'undo' || action.type === 'redo') return next
  const kept = ON_GRACE.has(action.type) || (action.type === 'place' && action.grace === true)
  return next.grace && !kept ? { ...next, grace: false } : next
}

/** An action made in the voice chosen, on a piano staff (ADR 0114). */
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
    case 'dot':
    case 'tuplet': {
      const shown = shownValue(state) ?? state.value
      const value =
        action.type === 'dot'
          ? toggledDot(shown, draft.meter, action.dots)
          : toggledTuplet(shown, action.num, draft.meter)
      return value === shown ? state : valueChosen(state, value)
    }
    case 'mode':
      return { ...state, mode: action.mode ?? nextMode(state.mode), struck: null }
    case 'voice':
      return isHandLayer(layer)
        ? { ...state, voice: state.voice === 2 ? 1 : 2, struck: null }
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
      // A grace note's head tapped: its notes' grace notes chosen, where they have some.
      const graced =
        action.grace === true &&
        placed.layer !== 'chords' &&
        notesAt(placed.draft, placed.layer, placed.caret).some(
          (n) => (n.marks?.grace?.length ?? 0) > 0,
        )
      return graced ? { ...placed, grace: true } : placed
    }
    case 'selectAll': {
      // The whole staff, as Flat's and Dorico's ⌘A; the caret at its start.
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
    case 'key':
      return keyPlayed(state, action.key, action.time)
    case 'addNote':
      // Never struck with a key played a moment before: a note of its own.
      return layer === 'chords'
        ? state
        : keyPlayed(
            { ...state, struck: null },
            addNoteKey(draft, layer, state.caret),
            Number.NEGATIVE_INFINITY,
          )
    case 'rest': {
      if (layer === 'chords') return state
      // The notes chosen made rests, still chosen.
      if (state.selection) {
        const span = selectionSpan(state.selection)
        return commit(state, deleteNotes(draft, layer, span), {
          caret: span.from,
          selection: state.selection,
          struck: null,
        })
      }
      // In Insert mode a rest, like a note, is written in room made for it, the later notes pushed
      // right (ADR 0114); with none to push, as Replace writes it, stopping at the song's end.
      const room = state.mode === 'insert' ? makeRoom(draft, layer, caret, stepOf(state)) : draft
      const result = writeRest(room, layer, caret, stepOf(state))
      return commit(state, result.draft, { caret: result.end, struck: null })
    }
    case 'delete': {
      if (layer !== 'chords') {
        // The notes chosen in this row taken, the caret at their start; a chord's one note chosen,
        // that note alone (ADR 0096).
        const span = chosenSpan(state)
        if (typeof span !== 'number' && 'from' in span)
          return commit(state, takenAway(state, layer, span), {
            caret: span.from,
            selection: null,
            struck: null,
          })
        // The chord stays, so there is no gap to close.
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
      const next = addStaff(draft, action.place, {
        ...(action.name === undefined ? {} : { name: action.name }),
        ...(action.clef === undefined ? {} : { clef: action.clef }),
      })
      // The caret on the staff added, where it was in time.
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
      const next = removeStaff(draft, action.place)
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
      // The caret stays on the staff it was on, wherever that staff now stands.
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
      // Never every staff out of sight: a lead sheet keeps its single staves (ADR 0114).
      if (draft.leadSheet === action.hidden || (action.hidden && draft.staves.length === 0))
        return state
      const next = { ...draft, leadSheet: action.hidden }
      // The caret leaves a hand put out of sight for the top staff's.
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
        ? state
        : commit(state, respellNotes(draft, layer, spellSpan(state)), {
            struck: null,
            selection: state.selection,
          })
    case 'cross':
      return isHandLayer(layer)
        ? commit(state, crossNotes(draft, layer, spellSpan(state), action.to), {
            struck: null,
            selection: state.selection,
          })
        : state
    case 'fingers':
      return isHandLayer(layer)
        ? commit(state, setFingers(draft, layer, fingerPlace(state), action.fingers), {
            struck: null,
          })
        : state
    case 'mark': {
      if (layer === 'chords') return state
      return commit(state, markNotes(draft, layer, chosenSpan(state), action.mark), {
        struck: null,
        selection: state.selection,
      })
    }
    case 'numeral':
    case 'tempoChange':
    case 'text': {
      if (layer === 'chords') return state
      const span = chosenSpan(state)
      const next =
        action.type === 'numeral'
          ? toggleNumeral(draft, layer, span)
          : action.type === 'tempoChange'
            ? setTempoChange(draft, layer, span, action.tempo)
            : setText(draft, layer, span, action.text)
      return commit(state, next, { struck: null, selection: state.selection })
    }
    case 'line':
      if (layer === 'chords') return state
      return commit(state, lineOver(draft, layer, lineSpan(state), action.line), {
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
      // A note after the caret's of the same key: joined, as before. Else, in note input, the note
      // just written held on at the value chosen, the caret after it (research F5).
      const joined = tieNotes(draft, layer, caret)
      if (joined !== draft) return commit(state, joined, { struck: null })
      const held = tieOn(draft, layer, caret, stepOf(state))
      return commit(state, held.draft, { caret: held.end, struck: null })
    }
    // The words go under the staff they are written on alone (ADR 0097).
    case 'syllable':
      return singsHere(draft, layer)
        ? commit(state, setSyllable(draft, caret, action.verse, action.text), { struck: null })
        : state
    case 'chord':
      return chordSet(state, action.chord)
    case 'take':
      return commit(state, writeTake(draft, barAt(draft, caret).start, action.parts), {
        struck: null,
      })
    case 'bars':
      return barsEdited(state, action.edit)
    case 'barCount':
      return barsCounted(state, action.count)
    case 'clip':
      return clipEdited(state, action.edit)
    case 'repeat':
      return repeated(state)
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
    case 'joinSection':
      return commit(state, joinSection(draft, action.section))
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
    case 'tempo':
      return commit(state, setTempoMark(draft, action.mark, action.unit, action.text))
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
      const same =
        title === draft.title &&
        HEADER_FIELDS.every((field) => header[field] === draft.header?.[field])
      if (same) return state
      const { header: _was, ...rest } = draft
      const named = title === undefined ? rest : { ...rest, title }
      return commit(state, Object.keys(header).length > 0 ? { ...named, header } : named)
    }
    case 'layout': {
      // Kept as the score keeps it: each field read, the standard ones left out (A40).
      const layout = savedLayout(action.layout)
      if (JSON.stringify(layout ?? {}) === JSON.stringify(draft.layout ?? {})) return state
      const { layout: _was, ...rest } = draft
      return commit(state, layout ? { ...rest, layout } : rest)
    }
    case 'undo':
    case 'redo':
      return undone(state, action.type)
  }
}
