import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft } from '@/entities/piece'
import { fieldClosedBy, type FieldKind } from './fields'
import { holdsCode, techniquesCode } from './mark-codes'
import { markPlaced } from './mark-place'
import type { MarkChoice } from './marks'
import type { EditorState } from './state'
import { createEditorStore } from './store'
import { dynamicCode } from './typed-dynamics'

const at = (beat: number, notes: string): EditorState => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C C'],
      staves: [{ notes }],
      leadSheet: true,
    }),
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: beat * TICKS_PER_BEAT, layer: 'staff0' })
  return store.getState()
}
const codes = (state: EditorState) => [dynamicCode(state), holdsCode(state), techniquesCode(state)]

describe('a sign typed at a rest', () => {
  it('starts from the rest’s own signs, never the next note’s', () => {
    expect(codes(at(0, 'r/2[ferm,f,dolce] C5/2[p,breath] | C5/4'))).toEqual([
      'f',
      'fermata',
      'dolce',
    ])
    expect(codes(at(0, 'r/2 C5/2[p,breath,cantabile] | C5/4'))).toEqual(['', '', ''])
  })

  it.each(['numeral', 'nashville'] as const)('a %s stays on it', (type) => {
    expect(markPlaced(at(0, 'r/2 C5/2 | C5/4'), { type })).toBeNull()
  })

  it.each<[string, MarkChoice, number | null]>([
    ['a dynamic stays on it', { kind: 'dynamic', dynamic: 'p' }, null],
    ['a fermata stays on it', { kind: 'articulation', articulation: 'fermata' }, null],
    ['a staccato goes to the next note', { kind: 'articulation', articulation: 'staccato' }, 2],
  ])('%s', (_how, mark, beat) => {
    const placed = markPlaced(at(0, 'r/2 C5/2 | C5/4'), { type: 'mark', mark })
    expect(placed).toEqual(
      beat === null ? null : { type: 'place', tick: beat * TICKS_PER_BEAT, layer: 'staff0' },
    )
  })

  it.each<[FieldKind, ReturnType<typeof fieldClosedBy>]>([
    ['dynamic', null],
    ['holds', null],
    ['techniques', null],
    ['ornaments', 'chooseNote'],
  ])('its %s field in an empty bar', (kind, closed) => {
    expect(fieldClosedBy(kind, at(0, 'r/4 | C5/4'))).toBe(closed)
  })
})

it.each<FieldKind>(['interval', 'moveBy'])('its %s field is open inside a held note', (kind) => {
  expect(fieldClosedBy(kind, at(1, 'C5/2 r/2 | C5/4'))).toBeNull()
})
