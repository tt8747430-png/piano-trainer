import * as v from 'valibot'
import { describe, expect, it } from 'vitest'
import { parseRow, parseWith } from './parsed'
import { localText, writtenText } from './text'

const shape = v.strictObject({
  id: v.string(),
  name: writtenText,
  lines: v.array(
    v.union([
      v.strictObject({ major: v.picklist(['I', 'IV', 'V']) }),
      v.strictObject({ minor: v.picklist(['i', 'iv', 'v']) }),
    ]),
  ),
})

const row = { id: 'one', name: { en: 'One', ru: 'Один' }, lines: [{ major: 'IV' }] }

describe('parseWith', () => {
  it('gives the value of a row that fits', () => {
    expect(parseWith(shape, row)).toStrictEqual({ ok: true, value: row })
  })

  it.each([
    ['the row itself', '', 'one'],
    ['a missing field', 'name', { id: 'one', lines: [] }],
    ['an empty translation', 'name.ru', { ...row, name: { en: 'One', ru: '  ' } }],
    ['a field it does not know', 'colour', { ...row, colour: 'red' }],
    [
      'a wrong value in one shape of a union',
      'lines.0.major',
      { ...row, lines: [{ major: 'II' }] },
    ],
    ['a value that fits no shape of a union', 'lines.0', { ...row, lines: [{ dominant: 'V' }] }],
  ])('names %s', (_, field, value) => {
    expect(parseWith(shape, value)).toMatchObject({ ok: false, field })
  })
})

describe('parseRow', () => {
  it('refuses a row with another id', () => {
    expect(parseRow(shape, 'two', row)).toMatchObject({ ok: false, field: 'id' })
  })
})

describe('localText', () => {
  it('takes untranslated text that writtenText refuses', () => {
    const half = { en: 'One', ru: '' }
    expect(parseWith(localText, half).ok).toBe(true)
    expect(parseWith(writtenText, half)).toMatchObject({ ok: false, field: 'ru' })
  })
})
