import { describe, expect, it } from 'vitest'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { parseFigureRow } from './figure-schema'

const text = (en: string, ru = en) => ({ en, ru })

const row = (fields: object = {}) => ({
  id: 'rh-b1',
  order: 1,
  hand: 'rh',
  group: 'chords',
  name: text('Chord on every beat'),
  figure: { kind: 'events', events: '0/4 C,4/4 C,8/4 C,12/4 C' },
  ...fields,
})

describe('parseFigureRow', () => {
  it.each(
    SNAPSHOT_FIXTURE.flatMap(({ kind, id, body }) =>
      kind === 'figure' ? [[id, body] as const] : [],
    ),
  )('reads the figure row %s as it is written', (id, body) => {
    expect(parseFigureRow(id, body)).toStrictEqual({ ok: true, value: body })
  })

  it.each([
    ['another figure', 'id', row({ id: 'rh-b2' })],
    ['an id without its hand', undefined, row({ id: 'b1' })],
    ['a hand the piano does not have', 'hand', row({ hand: 'feet' })],
    ['a group of the other hand', 'group', row({ group: 'held' })],
    ['an order below one', 'order', row({ order: 0 })],
    [
      'events it cannot read',
      'figure.events',
      row({ figure: { kind: 'events', events: '0/4 Q' } }),
    ],
    [
      'a tune figure in the left hand',
      'figure.kind',
      row({
        id: 'lh-mel',
        hand: 'lh',
        group: 'held',
        figure: { kind: 'tune', use: 'double', withoutTune: 'r4' },
      }),
    ],
    [
      'a tune figure that plays ends with nothing between',
      'figure.between',
      row({ figure: { kind: 'tune', use: 'ends', withoutTune: 'r4' } }),
    ],
    ['a field it does not know', 'colour', row({ colour: 'red' })],
  ])('refuses %s', (_, field, body) => {
    const parsed = parseFigureRow(
      body.hand === 'lh' ? 'lh-mel' : body.id === 'b1' ? 'b1' : 'rh-b1',
      body,
    )
    expect(parsed.ok).toBe(false)
    if (field !== undefined) expect(parsed).toMatchObject({ field })
  })
})
