import { expect, it } from 'vitest'
import { playedKey } from './run-key'

const key = (search: string) => playedKey('/play/saints', search)

it.each([
  ['at another tempo', '?hands=rh&tempo=60&mode=wait'],
  ['in another order', '?mode=wait&hands=rh'],
  ['with a panel open', '?hands=rh&mode=wait&panel=view&layout=chords'],
  ['with the loop growing', '?hands=rh&mode=wait&growth=after&turns=true'],
])('is the same run %s', (_, search) => {
  expect(key(search)).toBe(key('?hands=rh&mode=wait'))
})

it.each([
  ['with the other hand', '?hands=lh&mode=wait'],
  ['in another key', '?hands=rh&mode=wait&transpose=2'],
  ['of another loop', '?hands=rh&mode=wait&loop=1-2'],
])('is another run %s', (_, search) => {
  expect(key(search)).not.toBe(key('?hands=rh&mode=wait'))
})
