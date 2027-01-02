import { expect, it } from 'vitest'
import { keyOn, parseKey } from '.'

it.each([
  ['Db', 'C#m', 'Db'],
  ['Ab', 'G#m', 'Ab'],
  ['F#', 'F#m', 'F#'],
  ['B', 'Bm', 'B'],
  ['C', 'Cm', 'C'],
])('%s turned minor is %s, and major again %s', (major, minor, again) => {
  const key = parseKey(major)
  const turned = key && keyOn(key.tonic, true)
  expect(turned).toEqual(parseKey(minor))
  expect(turned && keyOn(turned.tonic, false)).toEqual(parseKey(again))
})
