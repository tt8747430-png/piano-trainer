import { spanAt, voiceOf, type NoteVoice, type Tick } from '@piano/music'
import { barNumber } from './bar-marks'
import { copyBars, deleteBars, pasteBars } from './bars'
import { selectionSpan, startOf } from './caret-moves'
import { chosenNotes, chosenSpan, spellSpan, takenAway } from './chosen'
import {
  clipFits,
  clipWithin,
  copyNotes,
  pasteArticulations,
  pasteAsOssia,
  pasteIntoVoice,
  pasteNotes,
  withoutLines,
  type NotesClip,
  type StaffClip,
} from './clip'
import { noteRows, selectedStaves } from './chord-note'
import { isHandLayer, type Draft, type Layer, type NoteLayer } from '@/entities/piece'
import { barsChosen, chosenBars } from './form-edits'
import { commit } from './history'
import { deleteNotes, insertionAt, isAt, notesAt } from './notes'
import { hasLyrics, pasteLyrics } from './pasted-lyrics'
import { insertReach, type ClipEdit, type EditorState } from './state'

function copied(state: EditorState, layer: NoteLayer): NotesClip | null {
  const { draft, caret } = state
  if (state.selection) {
    const clip = copyNotes(draft, layer, selectionSpan(state.selection), {
      without: state.selection.without,
      chosen: isAt(chosenSpan({ ...state, layer })),
    })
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

function copiedAcross(state: EditorState, layer: NoteLayer): NotesClip | null {
  const [top, ...rest] = selectedStaves(state.draft, layer, state.selection)
  if (!state.selection || top === undefined || rest.length === 0) return copied(state, layer)
  const span = selectionSpan(state.selection)
  const staves = [top, ...rest]
  const clips = staves.map((each) =>
    copyNotes(state.draft, each, span, {
      without: state.selection?.without,
      staves,
      chosen: isAt(chosenSpan({ ...state, layer: each })),
    }),
  )
  if (clips.every((clip) => clip.notes.length === 0)) return null
  const [first] = clips
  return first
    ? {
        ...first,
        below: clips
          .slice(1)
          .map(({ kind: _kind, layer: _layer, ticks: _ticks, ...staff }) => staff),
      }
    : null
}

function chosenVoice(state: EditorState): NoteVoice {
  const [voice, ...others] = new Set(chosenNotes(state).map(voiceOf))
  return voice === undefined || others.length > 0 ? state.voice : voice
}

interface Pasted {
  readonly draft: Draft
  readonly end: Tick
  readonly lowest?: NoteLayer
}

function pastedAcross(state: EditorState, draft: Draft, at: Tick, copied: NotesClip): Pasted {
  const { layer, insert } = state
  if (layer === 'chords') return { draft, end: at }
  const { reach, ticks } = insertionAt(draft, at, copied.ticks, insertReach(state))
  const { scope, stop } = reach
  const clip = insert ? clipWithin(copied, ticks) : copied
  const rows = noteRows(draft, { from: at, to: at + clip.ticks })
  const from = rows.indexOf(layer)
  const pianoRoomy = scope === 'player' && isHandLayer(layer)
  return (clip.below ?? []).reduce<Pasted & { readonly handsRoomy: boolean }>(
    (done, staff, i) => {
      const target = rows[from + i + 1]
      if (target === undefined) return done
      const hand = scope === 'player' && isHandLayer(target)
      const roomy = scope === 'global' || scope === 'bar' || (hand && done.handsRoomy)
      const below = pasteNotes(
        done.draft,
        target,
        at,
        { kind: 'notes', layer: target, ticks: clip.ticks, ...staff },
        insert && !roomy,
        { scope: hand ? 'player' : 'voice', stop },
      )
      return {
        draft: below.draft,
        end: Math.max(done.end, below.end),
        lowest: target,
        handsRoomy: done.handsRoomy || hand,
      }
    },
    { ...pasteNotes(draft, layer, at, clip, insert, reach), handsRoomy: pianoRoomy },
  )
}

function lyricsPasted(state: EditorState, at: Tick, clip: NotesClip): Pasted {
  const { draft, layer, selection } = state
  const chosen = selectedStaves(draft, layer, selection)
  const rows = noteRows(draft, { from: at, to: at + clip.ticks })
  const under = clip.below ?? chosen.slice(1).map(() => clip)
  const top = chosen[0] === undefined ? -1 : rows.indexOf(chosen[0])
  const voices = { from: clip.voice ?? 1, to: chosenVoice(state) }
  return [clip, ...under].reduce<Pasted>(
    (done, staff, i) => {
      const target = rows[top + i]
      if (top < 0 || target === undefined) return done
      const { draft: next, end } = pasteLyrics(done.draft, target, at, staff, voices)
      return {
        draft: next,
        end: Math.max(done.end, end),
        ...(i > 0 ? { lowest: target } : {}),
      }
    },
    { draft, end: at },
  )
}

function pastedOver(state: EditorState, at: Tick, clip: NotesClip): Pasted & { top: Layer } {
  const { draft, layer, selection, insert } = state
  const [top = layer, ...under] = selectedStaves(draft, layer, selection)
  const { kind: _kind, layer: _layer, ticks, below, ...line } = clip
  const spread = below || under.length === 0 ? clip : { ...clip, below: under.map(() => line) }
  const room = selection && !insert ? selectionSpan(selection).to - at : 0
  const times = Math.max(1, Math.floor(room / Math.max(1, ticks)))
  return Array.from({ length: times }).reduce<Pasted & { top: Layer }>(
    (done, _, nth) => ({
      ...pastedAcross({ ...state, layer: top }, done.draft, at + nth * ticks, spread),
      top,
    }),
    { draft, end: at, top },
  )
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
  const taken = copiedAcross(state, state.layer)
  return (
    taken && {
      kind: 'notes',
      count: (taken.below ?? []).reduce((sum, { notes }) => sum + notes.length, taken.notes.length),
    }
  )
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
    case 'pasteLyrics':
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
  const ticks = [clip, ...(clip.below ?? [])].flatMap(
    ({ notes, spans = [], pedal = [], rests = [] }) => [
      ...rests.flatMap((rest) => [rest.startTick, rest.durationTicks]),
      ...notes.flatMap((n) => [n.startTick, n.durationTicks]),
      ...spans.flatMap((span) => [span.from, span.to]),
      ...pedal.map((event) => event.tick),
    ],
  )
  if (![clip.ticks, ...ticks].every((tick) => Number.isInteger(tick * by))) return null
  const staff = ({ notes, spans, pedal, rests }: StaffClip): StaffClip => ({
    notes: notes.map((n) => ({
      ...n,
      startTick: n.startTick * by,
      durationTicks: n.durationTicks * by,
    })),
    ...(spans ? { spans: spans.map((span) => spanAt(span, span.from * by, span.to * by)) } : {}),
    ...(rests
      ? {
          rests: rests.map((rest) => ({
            ...rest,
            startTick: rest.startTick * by,
            durationTicks: rest.durationTicks * by,
          })),
        }
      : {}),
    ...(pedal ? { pedal: pedal.map((event) => ({ ...event, tick: event.tick * by })) } : {}),
  })
  return {
    ...clip,
    ...staff(clip),
    ticks: clip.ticks * by,
    ...(clip.below ? { below: clip.below.map(staff) } : {}),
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

export const canPasteLyrics = (state: EditorState): boolean =>
  state.layer !== 'chords' &&
  whyNoPaste(state) === null &&
  state.clip?.kind === 'notes' &&
  [state.clip, ...(state.clip.below ?? [])].some(hasLyrics)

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
  const { draft, layer } = state
  if (layer === 'chords') return barsClipped(state, edit)
  const at = state.selection ? selectionSpan(state.selection).from : state.caret
  const voice = pasteVoiceOf(edit)
  if (voice !== undefined) {
    if (!isHandLayer(layer) || state.clip?.kind !== 'notes') return state
    const pasted = pasteIntoVoice(draft, layer, at, state.clip, voice)
    const span = { from: at, to: pasted.end }
    return commit(state, pasted.draft, {
      caret: pasted.end,
      selection: { anchor: span, head: span },
      chordNote: null,
      struck: null,
    })
  }
  if (edit === 'pasteArticulations') {
    if (state.clip?.kind !== 'notes') return state
    const pasted = pasteArticulations(draft, layer, at, state.clip)
    if (pasted.draft === draft) return state
    const span = { from: at, to: pasted.end }
    return commit(state, pasted.draft, {
      selection: { anchor: span, head: span },
      chordNote: null,
      struck: null,
    })
  }
  if (edit === 'pasteLyrics') {
    if (state.clip?.kind !== 'notes') return state
    const pasted = lyricsPasted(state, at, state.clip)
    if (pasted.draft === draft) return state
    const span = { from: at, to: pasted.end }
    return commit(state, pasted.draft, {
      selection: {
        anchor: span,
        head: span,
        ...(pasted.lowest === undefined ? {} : { staffHead: pasted.lowest }),
      },
      chordNote: null,
      struck: null,
    })
  }
  if (edit === 'pasteOssia') {
    if (!isHandLayer(layer) || state.clip?.kind !== 'notes') return state
    const pasted = pasteAsOssia(draft, layer, at, state.clip)
    return commit(state, pasted.draft, { chordNote: null, struck: null })
  }
  if (edit === 'paste' || edit === 'pasteHalf' || edit === 'pasteDouble') {
    const clip = clipFor(state, edit)
    if (!clip) return state
    const pasted = pastedOver(state, at, clip)
    const span = { from: at, to: pasted.end }
    return commit(state, pasted.draft, {
      layer: pasted.top,
      caret: pasted.end,
      selection: {
        anchor: span,
        head: span,
        ...(pasted.lowest === undefined ? {} : { staffHead: pasted.lowest }),
      },
      chordNote: null,
      struck: null,
    })
  }
  const copy = copiedAcross(state, layer)
  if (!copy) return state
  const clip = { ...copy, voice: chosenVoice(state) }
  if (edit === 'copy') return { ...state, clip }
  const staves = [clip, ...(clip.below ?? [])]
  const cut = selectedStaves(draft, layer, state.selection).reduce((now, each, i) => {
    const staff = staves[i]
    const bare = emptied({ ...state, draft: now, layer: each }, each)
    return staff
      ? withoutLines(bare, each, at, { kind: 'notes', layer: each, ticks: clip.ticks, ...staff })
      : bare
  }, draft)
  if (edit === 'swap') {
    if (state.clip?.kind !== 'notes') return state
    const pasted = pastedAcross({ ...state, insert: false }, cut, at, state.clip)
    const span = { from: at, to: pasted.end }
    return commit(state, pasted.draft, {
      clip,
      caret: pasted.end,
      selection: {
        anchor: span,
        head: span,
        ...(pasted.lowest === undefined ? {} : { staffHead: pasted.lowest }),
      },
      chordNote: null,
      struck: null,
    })
  }
  return commit(state, cut, {
    clip,
    caret: at,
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
    ? copied(state, layer)
    : copied(typeof where === 'number' ? { ...state, caret: tick, chordNote: null } : state, layer)
  if (!clip || clip.notes.length === 0) return state
  const at = span ? span.to : tick + clip.ticks
  const pasted = pasteNotes(draft, layer, at, clip, state.insert, insertReach(state))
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
  const pasted = pasteNotes(draft, layer, at, clip, state.insert, insertReach(state))
  const copy = { from: at, to: pasted.end }
  return commit(state, pasted.draft, {
    caret: pasted.end,
    layer,
    selection: { anchor: copy, head: copy },
    chordNote: null,
    struck: null,
  })
}
