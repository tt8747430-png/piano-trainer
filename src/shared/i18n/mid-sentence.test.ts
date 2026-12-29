import { expect, it } from 'vitest'
import { midSentence } from './mid-sentence'

it.each([
  ['Соль мажор', 'соль мажор'],
  ['Ёлочка', 'ёлочка'],
  ['F · Мажорное трезвучие', 'F · Мажорное трезвучие'],
  ['I–IV–V–I · Ля мажор', 'I–IV–V–I · Ля мажор'],
  ['F3', 'F3'],
  ['Соль Си Ре', 'соль си ре'],
  ['До, Ми и Соль', 'до, ми и соль'],
  ['Си♭ Ре Фа', 'си♭ ре фа'],
  ['Соль\u00a0мажор', 'соль\u00a0мажор'],
])('says %s inside a Russian sentence as %s', (words, said) => {
  expect(midSentence(words)).toBe(said)
})
