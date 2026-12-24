import { expect, it } from 'vitest'
import { midSentence } from './mid-sentence'

it.each([
  ['Соль мажор', 'соль мажор'],
  ['Ёлочка', 'ёлочка'],
  ['F · Мажорное трезвучие', 'F · Мажорное трезвучие'],
  ['I–IV–V–I · Ля мажор', 'I–IV–V–I · Ля мажор'],
  ['F3', 'F3'],
])('says %s inside a Russian sentence as %s', (words, said) => {
  expect(midSentence(words)).toBe(said)
})
