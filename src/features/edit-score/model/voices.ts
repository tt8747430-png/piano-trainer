import type { PlacedNote } from '@piano/music/arrangement'
import {
  HAND_IDS,
  type HandId,
  byTime,
  isHandLayer,
  type Draft,
  type DraftStaff,
  type NoteLayer,
  barsOf,
  startsIn,
} from '@/entities/piece'
import { NOTE_VOICES, voiceField, voiceOf, type NoteVoice, type Tick } from '@piano/music'
import {
  endPlaceOf,
  placeOf,
  restsFollowing,
  spanBetween,
  spansFollowing,
  type Move,
  type VoicePlace,
} from './moved-spans'
import { doublesJoined, notesOf, withNotes } from './notes'
import type { BarRange } from './bars'
import { selectedStaves } from './chord-note'
import { chosenNotes } from './chosen'
import { pasteVoiceOf } from './clip-edits'
import type { EditorAction, EditorState, Selection } from './state'
import { commit } from './history'
import { barsSpan } from './timeline'

const IN_A_VOICE: ReadonlySet<EditorAction['type']> = new Set([
  'key',
  'rest',
  'delete',
  'repeat',
  'swap',
  'step',
  'shift',
  'respell',
  'courtesy',
  'cross',
  'accidental',
  'grace',
  'fingers',
  'mark',
  'line',
  'tie',
  'interval',
  'value',
  'dot',
  'tuplet',
  'lengthen',
  'scale',
  'scissors',
  'meetNext',
  'markStep',
  'clip',
  'requantize',
  'cycleDots',
  'quarterTone',
  'naturalSign',
  'microtone',
  'removeAccidentals',
  'rotate',
  'notehead',
  'stem',
])

const INSERTING: ReadonlySet<EditorAction['type']> = new Set([
  'key',
  'rest',
  'clip',
  'repeat',
  'delete',
])

export const editsAVoice = (action: EditorAction): boolean =>
  IN_A_VOICE.has(action.type) &&
  !(action.type === 'clip' && pasteVoiceOf(action.edit) !== undefined)

export function nextVoice(notes: readonly PlacedNote[], voice: NoteVoice): NoteVoice {
  const written = Math.max(...notes.map(voiceOf), 1)
  return NOTE_VOICES.find((v) => v > voice && v <= written + 1) ?? 1
}

export function createdVoice(notes: readonly PlacedNote[]): NoteVoice | null {
  const written = Math.max(...notes.map(voiceOf), 1)
  return NOTE_VOICES.find((v) => v === written + 1) ?? null
}

const inVoice = (voice: NoteVoice) => (n: PlacedNote) => voiceOf(n) === voice

export function writtenIn(n: PlacedNote, voice: NoteVoice): PlacedNote {
  if (voiceOf(n) === voice) return n
  const { voice: _was, ...first } = n
  return { ...first, ...voiceField(voice) }
}

const withHand = (draft: Draft, hand: HandId, notes: readonly PlacedNote[]): Draft => ({
  ...draft,
  hands: { ...draft.hands, [hand]: notes },
})

const KEEP_VOICE = { 1: 'voice1', 2: 'voice2', 3: 'voice3', 4: 'voice4' } as const

function keptAsFirst(selection: Selection | null, voice: NoteVoice): Selection | null {
  const keep = selection?.keep
  if (!selection || keep === undefined) return selection
  const swapped =
    keep === KEEP_VOICE[voice] ? KEEP_VOICE[1] : keep === KEEP_VOICE[1] ? KEEP_VOICE[voice] : keep
  return swapped === keep ? selection : { ...selection, keep: swapped }
}

export function editedInVoice(
  state: EditorState,
  action: EditorAction,
  edit: (state: EditorState) => EditorState,
): EditorState {
  const { draft, layer, voice } = state
  if (layer === 'chords') return edit(state)
  if (!isHandLayer(layer)) return editedInStaffVoice(state, layer, edit)
  const kept = {
    rh: draft.hands.rh.filter((n) => !inVoice(voice)(n)),
    lh: draft.hands.lh.filter((n) => !inVoice(voice)(n)),
  }
  const others = (hand: HandId) => kept[hand]
  if (voice === 1 && HAND_IDS.every((hand) => others(hand).length === 0)) return edit(state)
  const everywhere = state.insert && state.insertScope !== 'voice' && INSERTING.has(action.type)
  const riding: DraftStaff[] = everywhere
    ? HAND_IDS.map((hand) => ({ clef: 'treble', notes: others(hand), rides: true }))
    : []
  const alone: Draft = {
    ...draft,
    spans: spansExchanged(draft.spans, HAND_IDS, voice),
    staves: [...draft.staves, ...riding],
    hands: {
      rh: draft.hands.rh.filter(inVoice(voice)).map((n) => writtenIn(n, 1)),
      lh: draft.hands.lh.filter(inVoice(voice)).map((n) => writtenIn(n, 1)),
    },
  }
  const next = edit({ ...state, draft: alone, selection: keptAsFirst(state.selection, voice) })
  const selection = keptAsFirst(next.selection, voice)
  if (next.draft === alone) return { ...next, draft, selection }
  const othersAfter = (hand: HandId) =>
    next.draft.staves[draft.staves.length + HAND_IDS.indexOf(hand)]?.notes ?? others(hand)
  const rejoined = (hand: HandId) =>
    next.draft.hands[hand] === alone.hands[hand] && othersAfter(hand) === others(hand)
      ? draft.hands[hand]
      : [...next.draft.hands[hand].map((n) => writtenIn(n, voice)), ...othersAfter(hand)].sort(
          byTime,
        )
  const merged: Draft = {
    ...next.draft,
    spans: spansRejoined(draft, alone, next.draft, HAND_IDS, voice),
    staves: next.draft.staves.slice(0, draft.staves.length),
    hands: { rh: rejoined('rh'), lh: rejoined('lh') },
  }
  const pushed = next.past !== state.past ? next.past.at(-1) : undefined
  const past = pushed
    ? [...next.past.slice(0, -1), { ...pushed, draft, selection: state.selection }]
    : next.past
  return { ...next, draft: merged, selection, past }
}

function spansExchanged(
  spans: Draft['spans'],
  layers: readonly NoteLayer[],
  voice: NoteVoice,
): Draft['spans'] {
  const exchanged = (place: VoicePlace): VoicePlace =>
    layers.includes(place.layer) && (place.voice === voice || place.voice === 1)
      ? { ...place, voice: place.voice === voice ? 1 : voice }
      : place
  if (voice === 1) return spans
  return spans.map((span) =>
    span.ossia
      ? span
      : (spanBetween(span, exchanged(placeOf(span)), exchanged(endPlaceOf(span))) ?? span),
  )
}

const spansRejoined = (
  before: Draft,
  alone: Draft,
  after: Draft,
  layers: readonly NoteLayer[],
  voice: NoteVoice,
): Draft['spans'] =>
  after.spans === alone.spans ? before.spans : spansExchanged(after.spans, layers, voice)

function editedInStaffVoice(
  state: EditorState,
  layer: NoteLayer,
  edit: (state: EditorState) => EditorState,
): EditorState {
  const { draft, voice } = state
  const notes = notesOf(draft, layer)
  const others = notes.filter((n) => !inVoice(voice)(n))
  if (voice === 1 && others.length === 0) return edit(state)
  const alone = withNotes(
    { ...draft, spans: spansExchanged(draft.spans, [layer], voice) },
    layer,
    notes.filter(inVoice(voice)).map((n) => writtenIn(n, 1)),
  )
  const next = edit({ ...state, draft: alone, selection: keptAsFirst(state.selection, voice) })
  const selection = keptAsFirst(next.selection, voice)
  if (next.draft === alone) return { ...next, draft, selection }
  const after = notesOf(next.draft, layer)
  const merged =
    after === notesOf(alone, layer)
      ? withNotes(next.draft, layer, notes)
      : withNotes(next.draft, layer, [...after.map((n) => writtenIn(n, voice)), ...others])
  const pushed = next.past !== state.past ? next.past.at(-1) : undefined
  const past = pushed
    ? [...next.past.slice(0, -1), { ...pushed, draft, selection: state.selection }]
    : next.past
  const spans = spansRejoined(draft, alone, next.draft, [layer], voice)
  return { ...next, draft: { ...merged, spans }, selection, past }
}

const inBars = (draft: Draft, range: BarRange) => {
  const span = barsSpan(draft, range)
  return (tick: Tick) => span !== null && tick >= span.from && tick < span.to
}

export type VoicePair = readonly [NoteVoice, NoteVoice]

export const VOICE_PAIRS: readonly VoicePair[] = NOTE_VOICES.flatMap((one) =>
  NOTE_VOICES.filter((two) => two > one).map((two): VoicePair => [one, two]),
)

export function exchangeVoices(
  draft: Draft,
  layer: NoteLayer,
  { from, to }: BarRange,
  [one, two]: VoicePair,
): Draft {
  const notes = notesOf(draft, layer)
  const paired = (n: PlacedNote) => voiceOf(n) === one || voiceOf(n) === two
  const voiced = barsOf(draft)
    .slice(from, to + 1)
    .filter((placed) => notes.some((n) => paired(n) && startsIn(n.startTick, placed)))
  if (voiced.length === 0) return draft
  const inside = (n: PlacedNote) =>
    paired(n) && voiced.some((placed) => startsIn(n.startTick, placed))
  const other = (voice: NoteVoice) => (voice === one ? two : voice === two ? one : voice)
  const exchanged: Move['to'] = (place) =>
    place.layer === layer ? { layer, voice: other(place.voice) } : place
  return {
    ...withNotes(
      draft,
      layer,
      notes.map((n) => (inside(n) ? writtenIn(n, other(voiceOf(n))) : n)),
    ),
    spans: spansFollowing(draft, { takes: (n, on) => on === layer && inside(n), to: exchanged }),
    rests: restsFollowing(
      draft,
      (tick) => voiced.some((placed) => startsIn(tick, placed)),
      exchanged,
    ),
  }
}

function voiceChanged(state: EditorState, to: NoteVoice): Draft {
  return selectedStaves(state.draft, state.layer, state.selection).reduce((draft, layer) => {
    const chosen = new Set(chosenNotes({ ...state, draft, layer }))
    const notes = notesOf(draft, layer)
    return notes.some((n) => chosen.has(n) && voiceOf(n) !== to)
      ? {
          ...withNotes(
            draft,
            layer,
            doublesJoined(notes.map((n) => (chosen.has(n) ? writtenIn(n, to) : n))),
          ),
          spans: spansFollowing(draft, {
            takes: (n) => chosen.has(n),
            to: () => ({ layer, voice: to }),
          }),
        }
      : draft
  }, state.draft)
}

const keptIn = (selection: Selection | null, to: NoteVoice): Selection | null =>
  selection?.keep?.startsWith('voice') ? { ...selection, keep: KEEP_VOICE[to] } : selection

export function changedVoice(state: EditorState, to: NoteVoice): EditorState {
  if (state.layer === 'chords') return state
  return commit(state, voiceChanged(state, to), {
    struck: null,
    selection: keptIn(state.selection, to),
  })
}

export function swapHands(draft: Draft, range: BarRange): Draft {
  const inBar = inBars(draft, range)
  const inside = (n: PlacedNote) => inBar(n.startTick)
  const moved = (hand: HandId) => draft.hands[hand].filter(inside)
  const kept = (hand: HandId) => draft.hands[hand].filter((n) => !inside(n))
  if (moved('rh').length === 0 && moved('lh').length === 0) return draft
  const upper = withHand(draft, 'rh', [...kept('rh'), ...moved('lh')].sort(byTime))
  const to: Move['to'] = ({ layer, voice }) => ({
    layer: layer === 'rh' ? 'lh' : layer === 'lh' ? 'rh' : layer,
    voice,
  })
  return {
    ...withHand(upper, 'lh', [...kept('lh'), ...moved('rh')].sort(byTime)),
    spans: spansFollowing(draft, { takes: inside, to }),
    rests: restsFollowing(draft, inBar, to),
  }
}
