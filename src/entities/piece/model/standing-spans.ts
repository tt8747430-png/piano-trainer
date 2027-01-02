import type { StaffNote } from '@piano/music/arrangement'
import { endStaffOf, tiedPitches, type Tick } from '@piano/music'
import { staffPlace } from '@piano/music/notation'
import { readDraft, writeDraft, type Draft, type DraftSpan } from './draft'
import { musicOfFlows, songFlows, songMusicOf } from './flows'
import { isHandLayer, layerAcross, type NoteLayer } from './layers'
import type { PieceMusic } from './music'
import type { Flow } from './types'

type HeldSpan = Exclude<DraftSpan, { readonly kind: 'hairpin' }>

const isHeld = (span: DraftSpan): span is HeldSpan => span.kind !== 'hairpin'

const notesOn = (draft: Draft, layer: NoteLayer, ossia: true | undefined): readonly StaffNote[] =>
  isHandLayer(layer)
    ? ((ossia ? draft.ossia : draft.hands)?.[layer] ?? [])
    : (draft.staves[staffPlace(layer)]?.notes ?? [])

function endsOf(draft: Draft, span: HeldSpan) {
  const end = layerAcross(span.layer, endStaffOf(span))
  const within = ({ startTick }: { readonly startTick: Tick }) =>
    startTick >= span.from && startTick <= span.to
  return {
    starts: notesOn(draft, span.layer, span.ossia).filter(within),
    ends: notesOn(draft, end, span.ossia).filter(within),
  }
}

function stands(draft: Draft, span: HeldSpan): boolean {
  const { starts, ends } = endsOf(draft, span)
  if (span.kind === 'tie') return tiedPitches(span, starts, ends).length > 0
  return starts.some((n) => n.startTick === span.from) && ends.some((n) => n.startTick === span.to)
}

function onNotesLeft(draft: Draft, span: HeldSpan): DraftSpan[] {
  if (stands(draft, span)) return [span]
  if (span.kind !== 'slur') return []
  const { starts, ends } = endsOf(draft, span)
  const from = Math.min(...starts.map((n) => n.startTick))
  const to = Math.max(...ends.map((n) => n.startTick))
  const graceGone = span.grace !== undefined && from !== span.from
  return from < to && !graceGone ? [{ ...span, from, to }] : []
}

const placeOf = ({ kind, layer, ossia }: DraftSpan): string => [kind, layer, ossia].join()

function mended(music: PieceMusic, flow: Flow, sources: readonly PieceMusic[]): Flow {
  const draftOf = (song: PieceMusic, { music: own }: Flow) =>
    readDraft({ ...songMusicOf(song), ...own })
  const draft = draftOf(music, flow)
  const hanging = draft.spans.filter((span) => isHeld(span) && !stands(draft, span))
  if (hanging.length === 0) return flow
  const leftByHand = new Set(
    sources.flatMap((source) =>
      songFlows(source)
        .filter(({ id }) => id === flow.id)
        .map((own) => draftOf(source, own))
        .flatMap((own) => own.spans.filter((span) => isHeld(span) && !stands(own, span)))
        .map(placeOf),
    ),
  )
  const spans = draft.spans.flatMap((span) =>
    isHeld(span) && !leftByHand.has(placeOf(span)) ? onNotesLeft(draft, span) : [span],
  )
  const written = writeDraft({ ...draft, spans })
  const { handSpans: _handSpans, ossiaSpans: _ossiaSpans, staves, ...kept } = flow.music
  return {
    ...flow,
    music: {
      ...kept,
      ...(staves
        ? {
            staves: staves.map(({ spans: _was, ...staff }, place) => {
              const own = written.staves?.[place]?.spans
              return own ? { ...staff, spans: own } : staff
            }),
          }
        : {}),
      ...(written.handSpans ? { handSpans: written.handSpans } : {}),
      ...(written.ossiaSpans ? { ossiaSpans: written.ossiaSpans } : {}),
    },
  }
}

export function withSpansStanding(music: PieceMusic, sources: readonly PieceMusic[]): PieceMusic {
  const flows = songFlows(music)
  const next = flows.map((flow) => mended(music, flow, sources))
  return next.every((flow, at) => flow === flows[at])
    ? music
    : musicOfFlows(songMusicOf(music), next)
}
