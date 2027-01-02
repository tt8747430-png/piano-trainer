import { oncePer } from '@/shared/lib'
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
import {
  bySpanStart,
  NOTE_VOICES,
  voiceField,
  voiceOf,
  type NoteVoice,
  type Tick,
} from '@piano/music'
import {
  endPlaceOf,
  restIn,
  restsFollowing,
  spanBetween,
  spansFollowing,
  type Move,
} from './moved-spans'
import { placeOf, type VoicePlace } from './spans'
import { changedHand, doublesJoined, notesOf, withNotes } from './notes'
import type { BarRange } from './bars'
import { selectedStaves } from './chord-note'
import { chosenNotes, spellNotes } from './chosen'
import { pasteVoiceOf } from './clip-edits'
import type { MarkChoice } from './marks'
import type { ClipEdit, EditorAction, EditorState, Selection } from './state'
import { asOneStep, commit } from './history'
import { beatsToSwap } from './swap'
import { barsSpan } from './timeline'

const MARKS_ON_NOTES: ReadonlySet<MarkChoice['kind']> = new Set([
  'articulation',
  'ornament',
  'arpeggio',
  'upright',
  'twoNoteTremolo',
])

const IN_A_VOICE: ReadonlySet<EditorAction['type']> = new Set([
  'key',
  'rest',
  'barRest',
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
  'tupletSide',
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
  'stemLength',
  'beam',
  'beamEnd',
])

const INSERTING: ReadonlySet<EditorAction['type']> = new Set([
  'key',
  'rest',
  'clip',
  'repeat',
  'delete',
])

const TOGETHER: ReadonlySet<EditorAction['type']> = new Set(['delete', 'rest', 'repeat'])

const CHOSEN_CLIPS: ReadonlySet<ClipEdit> = new Set(['copy', 'cut', 'swap'])

const PASTED_CLIPS: ReadonlySet<ClipEdit> = new Set(['paste', 'pasteHalf', 'pasteDouble', 'swap'])

const WRITTEN_AT_CARET: ReadonlySet<EditorAction['type']> = new Set(['key', 'barRest', 'swap'])

const ON_ONE_VOICE: ReadonlySet<EditorAction['type']> = new Set(['grace', 'fingers'])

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

const voiceKept = (selection: Selection | null): NoteVoice | undefined =>
  NOTE_VOICES.find((voice) => KEEP_VOICE[voice] === selection?.keep)

const voiceInHand = (state: EditorState): NoteVoice => voiceKept(state.selection) ?? state.voice

const voicesIn = (notes: readonly PlacedNote[]): readonly NoteVoice[] =>
  NOTE_VOICES.filter((voice) => notes.some(inVoice(voice)))

export function voicesReached(
  state: EditorState,
  reach: 'each' | 'one' = 'each',
): readonly NoteVoice[] {
  const inHand = voiceInHand(state)
  if (!state.selection || voiceKept(state.selection) !== undefined) return [inHand]
  const chosen = voicesIn(chosenNotes(state))
  const [first] = chosen
  if (first === undefined) return [inHand]
  if (reach === 'each' && state.selection.keep === undefined) return chosen
  return [chosen.includes(inHand) ? inHand : first]
}

export const marksOneVoice = ({ kind }: Pick<MarkChoice, 'kind'>): boolean =>
  !MARKS_ON_NOTES.has(kind)

function voicesEdited(state: EditorState, action: EditorAction): readonly NoteVoice[] {
  if (
    WRITTEN_AT_CARET.has(action.type) ||
    (action.type === 'clip' && !CHOSEN_CLIPS.has(action.edit))
  )
    return [voiceInHand(state)]
  const one =
    ON_ONE_VOICE.has(action.type) ||
    (action.type === 'line' && action.line !== 'slur') ||
    (action.type === 'mark' && marksOneVoice(action.mark))
  return voicesReached(state, one ? 'one' : 'each')
}

const alone = oncePer((_state: EditorState) => new Map<string, EditorState>())

export function voicesAlone(state: EditorState, voices = voicesReached(state)): EditorState {
  const { draft, layer } = state
  if (layer === 'chords') return state
  const notes = notesOf(draft, layer)
  const known = alone(state).get(voices.join())
  if (known) return known
  const own = notes.filter((n) => voices.includes(voiceOf(n)))
  const shown =
    own.length === notes.length ? state : { ...state, draft: withNotes(draft, layer, own) }
  alone(state).set(voices.join(), shown)
  return shown
}

export const eachVoiceEdited = (state: EditorState, action: EditorAction): EditorState[] =>
  editsAVoice(action)
    ? voicesEdited(state, action).map((voice) => voicesAlone({ ...state, voice }, [voice]))
    : [state]

const pastesVoices = ({ clip }: EditorState, action: EditorAction): boolean =>
  action.type === 'clip' &&
  PASTED_CLIPS.has(action.edit) &&
  clip?.kind === 'notes' &&
  [clip, ...(clip.below ?? [])].some(({ notes }) => voicesIn(notes).length > 1)

export function editedInVoices(
  state: EditorState,
  action: EditorAction,
  edit: (state: EditorState) => EditorState,
): EditorState {
  if (state.layer === 'chords') return edit(state)
  const voices = voicesEdited(state, action)
  const together = TOGETHER.has(action.type) || action.type === 'clip'
  if (pastesVoices(state, action) || (voices.length > 1 && together)) return edit(state)
  const done = voices.reduce(
    (now, voice) =>
      editedInVoice(
        { ...now, voice, selection: state.selection, caret: state.caret },
        action,
        edit,
      ),
    state,
  )
  return voices.length === 1
    ? { ...done, voice: state.voice }
    : asOneStep(state, { ...done, voice: state.voice }, 'joins' in action && action.joins === true)
}

export function swapPlaces(state: EditorState): readonly Tick[] {
  const { draft, layer } = state
  if (layer === 'chords') return []
  const inHand = inVoice(voiceInHand(state))
  return beatsToSwap(
    draft,
    notesOf(draft, layer).filter(inHand),
    draft.rests.filter((rest) => rest.layer === layer && voiceOf(rest) === voiceInHand(state)),
  ).map(({ start }) => start)
}

export const notesEdited = (state: EditorState): readonly PlacedNote[] =>
  spellNotes(voicesAlone(state))

function editedInVoice(
  state: EditorState,
  action: EditorAction,
  edit: (state: EditorState) => EditorState,
): EditorState {
  const { draft, layer } = state
  if (layer === 'chords') return edit(state)
  const voice = voiceInHand(state)
  const layers: readonly NoteLayer[] = isHandLayer(layer) ? HAND_IDS : [layer]
  const others = layers.map((each) => notesOf(draft, each).filter((n) => !inVoice(voice)(n)))
  const asFirst = (each: EditorState): EditorState => ({
    ...edit({ ...each, voice: 1 }),
    voice: state.voice,
  })
  if (voice === 1 && others.every((notes) => notes.length === 0))
    return state.voice === 1 ? edit(state) : asFirst(state)
  const everywhere = state.insert && state.insertScope !== 'voice' && INSERTING.has(action.type)
  const riding: DraftStaff[] = everywhere
    ? others.map((notes) => ({ clef: 'treble', notes, rides: true }))
    : []
  const beside = everywhere ? NO_SIGNS : signsBeside(draft, layers, voice)
  const exchanged = signsExchanged(signsWithout(draft, beside), layers, voice)
  const alone = layers.reduce<Draft>(
    (next, each) =>
      withNotes(
        next,
        each,
        notesOf(draft, each)
          .filter(inVoice(voice))
          .map((n) => writtenIn(n, 1)),
      ),
    { ...draft, ...exchanged, staves: [...draft.staves, ...riding] },
  )
  const next = asFirst({
    ...state,
    draft: alone,
    selection: keptAsFirst(state.selection, voice),
  })
  const selection = keptAsFirst(next.selection, voice)
  if (next.draft === alone) return { ...next, draft, selection }
  const signs = signsExchanged(next.draft, layers, voice)
  const staves = next.draft.staves.slice(0, draft.staves.length)
  const merged = layers.reduce<Draft>(
    (joined, each, i) => {
      const own = notesOf(next.draft, each)
      const ridden = next.draft.staves[draft.staves.length + i]?.notes ?? others[i] ?? []
      const untouched = own === notesOf(alone, each) && ridden === others[i]
      return withNotes(
        joined,
        each,
        untouched ? notesOf(draft, each) : [...own.map((n) => writtenIn(n, voice)), ...ridden],
      )
    },
    {
      ...next.draft,
      spans:
        next.draft.spans === alone.spans
          ? draft.spans
          : [...signs.spans, ...beside.spans].sort(bySpanStart),
      rests: next.draft.rests === alone.rests ? draft.rests : [...signs.rests, ...beside.rests],
      staves,
    },
  )
  const pushed = next.past !== state.past ? next.past.at(-1) : undefined
  const past = pushed
    ? [...next.past.slice(0, -1), { ...pushed, draft, selection: state.selection }]
    : next.past
  return { ...next, draft: merged, selection, past }
}

type Signs = Pick<Draft, 'spans' | 'rests'>

const NO_SIGNS: Signs = { spans: [], rests: [] }

function signsBeside(
  { spans, rests }: Draft,
  layers: readonly NoteLayer[],
  voice: NoteVoice,
): Signs {
  const beside = (place: VoicePlace) => layers.includes(place.layer) && place.voice !== voice
  return {
    spans: spans.filter((span) => !span.ossia && beside(placeOf(span)) && beside(endPlaceOf(span))),
    rests: rests.filter((rest) => beside(placeOf(rest))),
  }
}

function signsWithout({ spans, rests }: Draft, beside: Signs): Signs {
  const asideSpans = new Set(beside.spans)
  const asideRests = new Set(beside.rests)
  return {
    spans: asideSpans.size === 0 ? spans : spans.filter((span) => !asideSpans.has(span)),
    rests: asideRests.size === 0 ? rests : rests.filter((rest) => !asideRests.has(rest)),
  }
}

function signsExchanged(
  { spans, rests }: Signs,
  layers: readonly NoteLayer[],
  voice: NoteVoice,
): Signs {
  if (voice === 1) return { spans, rests }
  const exchanged = (place: VoicePlace): VoicePlace =>
    layers.includes(place.layer) && (place.voice === voice || place.voice === 1)
      ? { ...place, voice: place.voice === voice ? 1 : voice }
      : place
  return {
    spans: spans.map((span) =>
      span.ossia
        ? span
        : (spanBetween(span, exchanged(placeOf(span)), exchanged(endPlaceOf(span))) ?? span),
    ),
    rests: rests.map((rest) => restIn(rest, exchanged(placeOf(rest)))),
  }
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
  const moved = (hand: HandId, to: HandId) =>
    draft.hands[hand].filter(inside).map((n) => changedHand(n, hand, to))
  const kept = (hand: HandId) => draft.hands[hand].filter((n) => !inside(n))
  if (HAND_IDS.every((hand) => !draft.hands[hand].some(inside))) return draft
  const upper = withHand(
    draft,
    'rh',
    doublesJoined([...kept('rh'), ...moved('lh', 'rh')].sort(byTime)),
  )
  const to: Move['to'] = ({ layer, voice }) => ({
    layer: layer === 'rh' ? 'lh' : layer === 'lh' ? 'rh' : layer,
    voice,
  })
  return {
    ...withHand(upper, 'lh', doublesJoined([...kept('lh'), ...moved('rh', 'lh')].sort(byTime))),
    spans: spansFollowing(draft, { takes: inside, to }),
    rests: restsFollowing(draft, inBar, to),
  }
}
