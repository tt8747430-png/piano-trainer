import { describe, expect, it } from 'vitest'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { parseStyle } from './style-schema'

const text = (en: string, ru = en) => ({ en, ru })

const style = (fields: object = {}) => ({
  id: 'pop-1',
  order: 1,
  family: 'pop',
  name: text('Pop 1', 'Поп 1'),
  tempo: 100,
  variations: [{ rh: 'b1', lh: 'o', bass: 'R.....r.r.......', drums: { kick: 'X.......' } }],
  ...fields,
})

const variation = (fields: object) => ({ variations: [{ rh: 'b1', lh: 'o', ...fields }] })

describe('parseStyle', () => {
  it.each(
    SNAPSHOT_FIXTURE.flatMap(({ kind, id, body }) =>
      kind === 'style' ? [[id, body] as const] : [],
    ),
  )('reads the style row %s as it is written', (id, row) => {
    expect(parseStyle(id, row)).toStrictEqual({ ok: true, value: row })
  })

  it.each([
    ['another style', 'id', style({ id: 'pop-2' })],
    ['a place that is no whole number', 'order', style({ order: 1.5 })],
    ['a family of the pattern shelves', 'family', style({ family: 'patterns' })],
    ['a name still to be translated', 'name.ru', style({ name: { en: 'Pop 1', ru: '' } })],
    ['a meter the band does not play', 'meter', style({ meter: '5/4' })],
    ['a bass the band does not have', 'bass', style({ bass: 'bassSynth' })],
    ['no variation', 'variations', style({ variations: [] })],
    ['a figure the engine does not know', 'variations.0.rh', style(variation({ rh: 'b9' }))],
    ['a bass step it cannot play', 'variations.0.bass', style(variation({ bass: 'R..q' }))],
    [
      'a drum the kit does not have',
      'variations.0.drums.cowbell',
      style(variation({ drums: { cowbell: 'X...' } })),
    ],
    [
      'a stroke it cannot play',
      'variations.0.fill.drums.snare',
      style(variation({ fill: { drums: { snare: 'X..Z' } } })),
    ],
    ['a field it does not know', 'colour', style({ colour: 'red' })],
  ])('refuses %s, naming the field', (_, field, row) => {
    expect(parseStyle('pop-1', row)).toMatchObject({ ok: false, field })
  })
})
