import type { NoteVoice, Tick } from '@/shared/lib/music'
import { barNumber } from './bar-marks'
import { copyBars, deleteBars, pasteBars } from './bars'
import { selectionSpan, startOf } from './caret-moves'
import { chosenSpan, spellSpan, takenAway } from './chosen'
import {
  clipFits,
  copyNotes,
  pasteArticulations,
  pasteAsOssia,
  pasteIntoVoice,
  pasteNotes,
  type NotesClip,
} from './clip'
import { isHandLayer, type NoteLayer } from './draft'
import { barsChosen, chosenBars } from './form-edits'
import { commit } from './history'
import { deleteNotes, notesAt } from './notes'
import type { ClipEdit, EditorState } from './state'

function copied(state: EditorState, layer: NoteLayer): NotesClip | null {
  const { draft, caret } = state
  if (state.selection) {
    const clip = copyNotes(draft, layer, selectionSpan(state.selection))
    return clip.notes.length > 0 ? clip : null
  }
  const chord = notesAt(draft, layer, caret)
  const one = chord.filter((n) => n.midi === state.chordNote)
  const taken = one.length > 0 ? one : chord
  if (taken.length === 0) return null
  return {
    kind: 'notes',
    layer,
    notes: taken.map((n) => ({ ...n, startTick: 0 })),
    ticks: Math.max(...taken.map((n) => n.durationTicks)),
  }
}

export function copyTarget(
  state: EditorState,
):
  | { readonly kind: 'bars'; readonly from: number; readonly to: number }
  | { readonly kind: 'notes'; readonly count: number }
  | null {
  if (state.layer === 'chords') {
    const { from, to } = chosenBars(state)
    return { kind: 'bars', from: barNumber(state.draft, from), to: barNumber(state.draft, to) }
  }
  const taken = copied(state, state.layer)
  return taken && { kind: 'notes', count: taken.notes.length }
}

export function whyNoPaste(state: EditorState): 'empty' | 'toStaff' | 'toChords' | null {
  if (!state.clip) return 'empty'
  if (clipFits(state.clip, state.layer)) return null
  return state.clip.kind === 'notes' ? 'toStaff' : 'toChords'
}

function barsClipped(state: EditorState, edit: ClipEdit): EditorState {
  const { draft } = state
  const range = chosenBars(state)
  switch (edit) {
    case 'copy':
      return { ...state, clip: copyBars(draft, range) }
    case 'cut': {
      const next = deleteBars(draft, range)
      return commit(state, next, {
        clip: copyBars(draft, range),
        caret: startOf(next, range.from),
        selection: null,
      })
    }
    case 'pasteHalf':
    case 'pasteDouble':
    case 'pasteVoice1':
    case 'pasteVoice2':
    case 'pasteVoice3':
    case 'pasteVoice4':
    case 'pasteOssia':
    case 'pasteArticulations':
    case 'swap':
      return state
    case 'paste': {
      if (state.clip?.kind !== 'bars') return state
      const next = pasteBars(draft, range.to, state.clip)
      const first = range.to + 1
      return commit(state, next, {
        caret: startOf(next, first),
        selection: barsChosen(next, first, first + state.clip.bars.length - 1),
      })
    }
  }
}

const SCALES = { pasteHalf: 0.5, pasteDouble: 2 } as const

function scaled(clip: NotesClip, by: number): NotesClip | null {
  const ticks = [clip.ticks, ...clip.notes.flatMap((n) => [n.startTick, n.durationTicks])]
  if (!ticks.every((tick) => Number.isInteger(tick * by))) return null
  return {
    ...clip,
    ticks: clip.ticks * by,
    notes: clip.notes.map((n) => ({
      ...n,
      startTick: n.startTick * by,
      durationTicks: n.durationTicks * by,
    })),
  }
}

function clipFor(state: EditorState, edit: 'paste' | keyof typeof SCALES): NotesClip | null {
  if (state.clip?.kind !== 'notes') return null
  return edit === 'paste' ? state.clip : scaled(state.clip, SCALES[edit])
}

export function canPasteScaled(state: EditorState, edit: keyof typeof SCALES): boolean {
  return state.layer !== 'chords' && whyNoPaste(state) === null && clipFor(state, edit) !== null
}

export const canPasteArticulations = (state: EditorState): boolean =>
  state.layer !== 'chords' && whyNoPaste(state) === null && state.clip?.kind === 'notes'

export const canPasteIntoVoice = (state: EditorState): boolean =>
  isHandLayer(state.layer) && whyNoPaste(state) === null && state.clip?.kind === 'notes'

export function canSwapClip(state: EditorState): boolean {
  return (
    state.layer !== 'chords' &&
    whyNoPaste(state) === null &&
    state.clip?.kind === 'notes' &&
    copied(state, state.layer) !== null
  )
}

function emptied(state: EditorState, layer: NoteLayer) {
  const where = chosenSpan(state)
  return typeof where !== 'number' && ('key' in where || 'picked' in where)
    ? deleteNotes(state.draft, layer, where)
    : takenAway(state, layer, where)
}

const PASTE_VOICES: Partial<Readonly<Record<ClipEdit, NoteVoice>>> = {
  pasteVoice1: 1,
  pasteVoice2: 2,
  pasteVoice3: 3,
  pasteVoice4: 4,
}

export const pasteVoiceOf = (edit: ClipEdit): NoteVoice | undefined => PASTE_VOICES[edit]

export function clipEdited(state: EditorState, edit: ClipEdit): EditorState {
  const { draft, layer, caret } = state
  if (layer === 'chords') return barsClipped(state, edit)
  const voice = pasteVoiceOf(edit)
  if (voice !== undefined) {
    if (!isHandLayer(layer) || state.clip?.kind !== 'notes') return state
    const pasted = pasteIntoVoice(draft, layer, caret, state.clip, voice)
    const span = { from: caret, to: pasted.end }
    return commit(state, pasted.draft, {
      caret: pasted.end,
      selection: { anchor: span, head: span },
      chordNote: null,
      struck: null,
    })
  }
  if (edit === 'pasteArticulations') {
    if (state.clip?.kind !== 'notes') return state
    const pasted = pasteArticulations(draft, layer, caret, state.clip)
    if (pasted.draft === draft) return state
    const span = { from: caret, to: pasted.end }
    return commit(state, pasted.draft, {
      selection: { anchor: span, head: span },
      chordNote: null,
      struck: null,
    })
  }
  if (edit === 'pasteOssia') {
    if (!isHandLayer(layer) || state.clip?.kind !== 'notes') return state
    const pasted = pasteAsOssia(draft, layer, caret, state.clip)
    return commit(state, pasted.draft, { chordNote: null, struck: null })
  }
  if (edit === 'paste' || edit === 'pasteHalf' || edit === 'pasteDouble') {
    const clip = clipFor(state, edit)
    if (!clip) return state
    const pasted = pasteNotes(
      draft,
      layer,
      caret,
      clip,
      state.mode === 'insert',
      state.insertScope === 'global',
    )
    const span = { from: caret, to: pasted.end }
    return commit(state, pasted.draft, {
      caret: pasted.end,
      selection: { anchor: span, head: span },
      chordNote: null,
      struck: null,
    })
  }
  const clip = copied(state, layer)
  if (!clip) return state
  if (edit === 'copy') return { ...state, clip }
  const from = state.selection ? selectionSpan(state.selection).from : caret
  if (edit === 'swap') {
    if (state.clip?.kind !== 'notes') return state
    const pasted = pasteNotes(emptied(state, layer), layer, from, state.clip, false)
    const span = { from, to: pasted.end }
    return commit(state, pasted.draft, {
      clip,
      caret: pasted.end,
      selection: { anchor: span, head: span },
      chordNote: null,
      struck: null,
    })
  }
  return commit(state, emptied(state, layer), {
    clip,
    caret: from,
    selection: null,
    chordNote: null,
    struck: null,
  })
}

export function repeated(state: EditorState): EditorState {
  const { draft, layer } = state
  if (layer === 'chords') return state
  const where = spellSpan(state)
  const tick = typeof where === 'number' ? where : state.caret
  const span = state.selection && selectionSpan(state.selection)
  const clip = span
    ? copyNotes(draft, layer, span)
    : copied(typeof where === 'number' ? { ...state, caret: tick, chordNote: null } : state, layer)
  if (!clip || clip.notes.length === 0) return state
  const at = span ? span.to : tick + clip.ticks
  const pasted = pasteNotes(
    draft,
    layer,
    at,
    clip,
    state.mode === 'insert',
    state.insertScope === 'global',
  )
  const copy = { from: at, to: pasted.end }
  return commit(state, pasted.draft, {
    caret: pasted.end,
    selection: { anchor: copy, head: copy },
    chordNote: null,
    struck: null,
  })
}

export function copiedTo(state: EditorState, at: Tick, layer: NoteLayer): EditorState {
  const { draft } = state
  if (state.layer === 'chords') return state
  const clip = copied(state, state.layer)
  if (!clip) return state
  const pasted = pasteNotes(
    draft,
    layer,
    at,
    clip,
    state.mode === 'insert',
    state.insertScope === 'global',
  )
  const copy = { from: at, to: pasted.end }
  return commit(state, pasted.draft, {
    caret: pasted.end,
    layer,
    selection: { anchor: copy, head: copy },
    chordNote: null,
    struck: null,
  })
}
