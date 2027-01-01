import {
  typedDynamicsText,
  voiceOf,
  type HairpinSpan,
  type NoteMarks,
  type Tick,
  type TypedDynamics,
  type TypedLevel,
} from '@piano/music'
import { barAt, type Draft, type DraftSpan, type NoteLayer } from '@/entities/piece'
import { selectionSpan } from './caret-moves'
import { markTick, restForField } from './mark-place'
import { markNotes } from './marks'
import { notesOf } from './notes'
import { spansOn, spanStarting, withSpans } from './spans'
import type { EditorState } from './state'

type DraftHairpin = Extract<DraftSpan, { readonly kind: 'hairpin' }>

function hairpinsFrom(draft: Draft, layer: NoteLayer, from: Tick): readonly DraftHairpin[] {
  const chain: DraftHairpin[] = []
  let at = from
  for (;;) {
    const next = spanStarting(draft, layer, 'hairpin', at)
    if (next?.kind !== 'hairpin' || next.to <= at) return chain
    chain.push(next)
    at = next.to
  }
}

function beatMarksAt(draft: Draft, layer: NoteLayer, tick: Tick): NoteMarks | undefined {
  const notes = notesOf(draft, layer).filter((n) => n.startTick === tick)
  if (notes.length > 0) return (notes.find((n) => n.marks?.dynamic) ?? notes[0])?.marks
  return draft.rests.find((rest) => rest.layer === layer && rest.startTick === tick)?.marks
}

function levelOf(marks: NoteMarks | undefined): TypedLevel | null {
  if (!marks?.dynamic) return null
  return {
    dynamic: marks.dynamic,
    ...(marks.dynamicQualifier ? { qualifier: marks.dynamicQualifier } : {}),
    ...(marks.dynamicWords ? { words: marks.dynamicWords } : {}),
    ...(marks.dynamicWordsFirst ? { wordsFirst: true } : {}),
    ...(marks.dynamicEditorial ? { bracketed: true } : {}),
  }
}

function notesReached(state: EditorState, layer: NoteLayer): readonly Tick[] {
  const { draft, caret, selection } = state
  const bar = barAt(draft, caret)
  const { from, to } = selection
    ? selectionSpan(selection)
    : { from: caret, to: bar.start + bar.bar.ticks }
  return notesOf(draft, layer)
    .map((n) => n.startTick)
    .filter((at) => at >= from && at < to)
}

function startOf(state: EditorState): Tick | null {
  if (restForField(state, 'dynamic')) return state.caret
  if (!state.selection || state.layer === 'chords') return markTick(state)
  const reached = notesReached(state, state.layer)
  return reached.length > 0 ? Math.min(...reached) : null
}

export function dynamicCode(state: EditorState): string {
  const { draft, layer } = state
  const from = startOf(state)
  if (from === null || layer === 'chords') return ''
  const chain = hairpinsFrom(draft, layer, from)
  return typedDynamicsText({
    levels: [from, ...chain.map((span) => span.to)].map((tick) =>
      levelOf(beatMarksAt(draft, layer, tick)),
    ),
    graduals: chain.map((span) => ({
      form: span.form,
      ...(span.words ? { words: true } : {}),
      ...(span.niente ? { niente: true } : {}),
      ...(span.pocoAPoco ? { pocoAPoco: true } : {}),
      ...(span.poco ? { qualifier: 'poco' } : span.molto ? { qualifier: 'molto' } : {}),
    })),
  })
}

interface Placed {
  readonly ticks: readonly Tick[]
  readonly shown: readonly DraftHairpin[]
}

function placesOf(state: EditorState, layer: NoteLayer, turns: number): Placed | null {
  const { draft } = state
  const first = startOf(state)
  if (first === null) return null
  const onsets = [...new Set([first, ...notesOf(draft, layer).map((n) => n.startTick)])]
    .filter((at) => at >= first)
    .sort((a, b) => a - b)
  const last = Math.max(first, ...notesReached(state, layer))
  const chain = hairpinsFrom(draft, layer, first)
  const own = chain.map((span) => span.to)
  const shown = !state.selection || last === first || own.at(-1) === last ? chain : []
  if (shown.length > 0) {
    const end = own.at(-1) ?? first
    const ticks = [first, ...own, ...onsets.filter((at) => at > end)].slice(0, turns + 1)
    return ticks.length > turns ? { ticks, shown } : null
  }
  const within = onsets.filter((at) => at <= last)
  const over = within.length > turns ? within : onsets.slice(0, turns + 1)
  if (over.length <= turns) return null
  const ticks = Array.from({ length: turns + 1 }, (_, at) =>
    turns === 0 ? first : (over[Math.round((at * (over.length - 1)) / turns)] ?? first),
  )
  return { ticks, shown }
}

export function dynamicsRefused(
  state: EditorState,
  typed: TypedDynamics,
): 'chooseNote' | 'fewNotes' | null {
  if (state.layer === 'chords' || startOf(state) === null) return 'chooseNote'
  return placesOf(state, state.layer, typed.graduals.length) ? null : 'fewNotes'
}

function withLevel(
  state: EditorState,
  draft: Draft,
  layer: NoteLayer,
  tick: Tick,
  level: TypedLevel | null,
): Draft {
  const was = levelOf(beatMarksAt(draft, layer, tick))
  const put = level ?? was
  if (!put) return draft
  const { bracketed = false, ...rest } = put
  return markNotes(
    draft,
    layer,
    tick,
    { kind: 'dynamic', ...rest, bracketed },
    level !== null,
    state.voice,
  )
}

const NOTHING: TypedDynamics = { levels: [null], graduals: [] }

export function dynamicsWritten(state: EditorState, typed: TypedDynamics | null): Draft {
  const { draft, layer } = state
  const { levels, graduals } = typed ?? NOTHING
  if (layer === 'chords') return draft
  const places = placesOf(state, layer, graduals.length)
  const first = places?.ticks[0]
  if (!places || first === undefined) return draft
  const { ticks, shown } = places
  const voice = notesOf(draft, layer).find((n) => n.startTick === first)?.voice
  const starts = ticks.slice(0, -1)
  const replaced = (span: DraftSpan) =>
    span.kind === 'hairpin' &&
    (shown.includes(span) || (starts.includes(span.from) && voiceOf(span) === (voice ?? 1)))
  const own = spansOn(draft, layer)
  const drawn = graduals.map((gradual, at): DraftSpan => {
    const from = ticks[at] ?? first
    const to = ticks[at + 1] ?? from
    const was = own.find((span) => replaced(span) && span.from === from)
    const placed: HairpinSpan & { readonly layer: NoteLayer } = {
      kind: 'hairpin',
      layer,
      from,
      to,
      form: gradual.form,
      ...(was?.voice ? { voice: was.voice } : voice ? { voice } : {}),
      ...(was?.offset ? { offset: was.offset } : {}),
      ...(was?.hidden ? { hidden: true } : {}),
      ...(gradual.words ? { words: true } : {}),
      ...(gradual.niente ? { niente: true } : {}),
      ...(gradual.pocoAPoco ? { pocoAPoco: true } : {}),
      ...(gradual.qualifier ? { [gradual.qualifier]: true } : {}),
    }
    return placed
  })
  const spanned = withSpans(draft, [
    ...draft.spans.filter((span) => !own.includes(span) || !replaced(span)),
    ...drawn,
  ])
  const written = new Map(ticks.map((tick, at) => [tick, levels[at] ?? null]))
  const asShown = !typed || shown.length > 0
  return [...new Set([...ticks, ...shown.map((span) => span.to)])].reduce((next, tick) => {
    const level = written.get(tick) ?? null
    return level || asShown ? withLevel(state, next, layer, tick, level) : next
  }, spanned)
}
