import { describe, expect, it } from 'vitest'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { parsePattern, parsePatternDraft } from './pattern-schema'

const text = (en: string, ru = en) => ({ en, ru })

const pattern = (fields: object = {}) => ({
  id: 'M1',
  order: 1,
  group: 'five-ways',
  name: text('Bass + chords', 'Бас + аккорды'),
  idea: text('Chords over an octave', 'Аккорды над октавой'),
  rh: 'b1',
  lh: 'o',
  ...fields,
})

describe('parsePattern', () => {
  it.each(
    SNAPSHOT_FIXTURE.flatMap(({ kind, id, body }) =>
      kind === 'pattern' ? [[id, body] as const] : [],
    ),
  )('reads the pattern row %s as it is written', (id, row) => {
    expect(parsePattern(id, row)).toStrictEqual({ ok: true, value: row })
  })

  it.each([
    ['another pattern', 'id', pattern({ id: 'M2' })],
    ['a shelf with no id', 'group', pattern({ group: '' })],
    ['an order below one', 'order', pattern({ order: 0 })],
    ['a default for no known role', 'defaultFor', pattern({ defaultFor: 'waltz' })],
    ['a right-hand figure the engine does not know', 'rh', pattern({ rh: 'b9' })],
    ['a left-hand figure the engine does not know', 'lh', pattern({ lh: 'zz' })],
    [
      'a method code the charts do not use',
      'method.code',
      pattern({ method: { code: '9', label: text('Way 9') } }),
    ],
    ['a method with no label', 'method.label', pattern({ method: { code: '1' } })],
    ['a field it does not know', 'colour', pattern({ colour: 'red' })],
  ])('refuses %s, naming the field', (_, field, row) => {
    expect(parsePattern('M1', row)).toMatchObject({ ok: false, field })
    expect(parsePatternDraft('M1', row)).toMatchObject({ ok: false, field })
  })

  it('takes a draft still to be translated, and refuses it for publishing', () => {
    const draft = pattern({ idea: { en: 'Chords over an octave', ru: '' } })
    expect(parsePatternDraft('M1', draft)).toStrictEqual({ ok: true, value: draft })
    expect(parsePattern('M1', draft)).toMatchObject({ ok: false, field: 'idea.ru' })
  })
})
