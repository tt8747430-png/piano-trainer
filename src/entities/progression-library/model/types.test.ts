import { describe, expect, it } from 'vitest'
import { PROGRESSION_LIBRARY } from '../content/library'
import { parseProgression, parseProgressionDraft } from './types'

const asRow = (value: unknown): unknown => JSON.parse(JSON.stringify(value))

const progression = (fields: object = {}) => ({
  id: 'axis',
  style: 'pop',
  major: 'I V vi IV',
  name: { en: 'Axis', ru: 'Ось' },
  character: { en: 'Everywhere', ru: 'Везде' },
  ...fields,
})

describe('parseProgression', () => {
  it.each(PROGRESSION_LIBRARY.map((each) => [each.id, asRow(each)] as const))(
    'reads the built-in progression %s as it is written',
    (id, row) => {
      expect(parseProgression(id, row)).toStrictEqual({ ok: true, value: row })
    },
  )

  it.each([
    ['another progression', 'id', progression({ id: 'blues' })],
    ['a style of no known kind', 'style', progression({ style: 'polka' })],
    ['a pattern that does not exist', 'pattern', progression({ pattern: 'Z9' })],
    ['a mode of no known kind', 'mode', progression({ mode: 'aeolian' })],
  ])('refuses %s, naming the field', (_, field, row) => {
    expect(parseProgression('axis', row)).toMatchObject({ ok: false, field })
    expect(parseProgressionDraft('axis', row)).toMatchObject({ ok: false, field })
  })

  it('takes a draft whose numerals are still being written, and refuses it for publishing', () => {
    const draft = progression({ major: 'I V v' + 'x' })
    expect(parseProgressionDraft('axis', draft)).toStrictEqual({ ok: true, value: draft })
    expect(parseProgression('axis', draft).ok).toBe(false)
  })

  it('refuses a progression with no line in either mode', () => {
    const { major: _major, ...lineless } = progression()
    expect(parseProgression('axis', lineless).ok).toBe(false)
  })
})
