import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, type Draft, type NoteLayer } from '@/entities/piece'
import { clipEdited } from './clip-edits'
import type { ClipEdit, MarkFilter } from './state'
import { createEditorStore } from './store'

const BEAT = TICKS_PER_BEAT
const BAR = 4 * BEAT
const HALF_BAR = { from: 0, to: 2 * BEAT }
const DRAFT: Draft = {
  ...readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C'],
    hands: { rh: 'C5/1 D5/1 E5/2 | G5/4', lh: 'C3/1 D3/1 E3/2 | G3/4' },
  }),
  spans: [
    { kind: 'slur', layer: 'rh', from: 0, to: BEAT },
    { kind: 'hairpin', form: 'cresc', layer: 'lh', from: 0, to: 2 * BEAT },
  ],
}

function pasted(edit: ClipEdit, staffHead?: NoteLayer) {
  const start = createEditorStore(DRAFT, () => undefined).getState()
  const chosen = {
    ...start,
    layer: 'rh' as const,
    selection: { anchor: HALF_BAR, head: HALF_BAR, ...(staffHead && { staffHead }) },
  }
  const copied = clipEdited(chosen, 'copy')
  const next = clipEdited({ ...copied, selection: null, caret: BAR }, edit)
  return next.draft.spans
    .filter((span) => span.from >= BAR)
    .map(({ kind, layer, from, to, voice, ossia }) =>
      [
        kind,
        layer,
        (from - BAR) / BEAT,
        (to - BAR) / BEAT,
        ...(voice ? [`voice ${voice}`] : []),
        ...(ossia ? ['ossia'] : []),
      ].join(' '),
    )
    .sort()
}

describe('slurs and hairpins go where their notes are pasted', () => {
  it.each<[string, ClipEdit, NoteLayer | undefined, string[]]>([
    ['on both staves, each its own', 'paste', 'lh', ['hairpin lh 0 2', 'slur rh 0 1']],
    ['at half the length', 'pasteHalf', undefined, ['slur rh 0 0.5']],
    ['at twice the length', 'pasteDouble', 'lh', ['hairpin lh 0 4', 'slur rh 0 2']],
    ['in the second voice', 'pasteVoice2', undefined, ['slur rh 0 1 voice 2']],
    ['on the ossia', 'pasteOssia', undefined, ['slur rh 0 1 ossia']],
  ])('%s', (_where, edit, staffHead, expected) => {
    expect(pasted(edit, staffHead)).toEqual(expected)
  })
})

describe('the pedal is copied with the left hand', () => {
  const pedalled = (without: readonly MarkFilter[] = [], pedal = DRAFT.pedal) => {
    const start = createEditorStore({ ...DRAFT, pedal }, () => undefined).getState()
    const selection = { anchor: HALF_BAR, head: HALF_BAR, staffHead: 'lh' as const, without }
    const copied = clipEdited({ ...start, layer: 'rh', selection }, 'copy')
    return (edit: ClipEdit, layer: 'rh' | 'lh' = 'rh') =>
      clipEdited({ ...copied, layer, selection: null, caret: BAR }, edit).draft.pedal.map(
        ({ tick, kind, pedal: side }) => `${side ? `${side} ` : ''}${kind} ${tick / BEAT}`,
      )
  }
  const down = { tick: 0, kind: 'down' as const }
  const up = { tick: BEAT, kind: 'up' as const }

  it('with its notes, at their length', () => {
    expect(pedalled([], [down, up])('paste')).toEqual(['down 0', 'up 1', 'down 4', 'up 5'])
    expect(pedalled([], [down, up])('pasteDouble')).toEqual(['down 0', 'up 1', 'down 4', 'up 6'])
  })

  it('and changes a pedal held over the place', () => {
    const late = { tick: 7 * BEAT, kind: 'up' as const }
    expect(pedalled([], [down, late])('paste')).toEqual(['down 0', 'change 4', 'up 6'])
  })

  it('without lifting another pedal that is held over the place', () => {
    const soft = { tick: 0, kind: 'down' as const, pedal: 'una-corda' as const }
    const loud = { ...soft, tick: 7 * BEAT, kind: 'up' as const }
    expect(pedalled([], [soft, down, up, loud])('paste')).toEqual([
      'down 0',
      'una-corda down 0',
      'up 1',
      'down 4',
      'up 5',
      'una-corda up 7',
    ])
  })

  it('unless it is left out of the selection', () => {
    expect(pedalled(['pedal'], [down, up])('paste')).toEqual(['down 0', 'up 1'])
  })
})
