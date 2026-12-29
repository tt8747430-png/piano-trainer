import { expect, it } from 'vitest'
import { targetSaid } from './log-said'

const ID = '2f1c7f6e-0b51-4c0c-9a51-0f5b8f3f8f10'
const OTHER = '7a0e4d5e-3a7f-4a53-8f0e-6d2f0d1c2b3a'
const NAMES = new Map([
  [ID, 'Choir'],
  [OTHER, 'Ann'],
])

it.each([
  [{ target: ID, name: null, memberId: null }, 'Choir'],
  [{ target: ID, name: null, memberId: OTHER }, 'Ann · Choir'],
  [{ target: 'jam', name: null, memberId: null }, 'jam'],
  [{ target: 'gone-id', name: 'River Song', memberId: null }, 'River Song'],
  [{ target: ID.replace('2', '3'), name: null, memberId: null }, 'since deleted'],
])('%j is said as %s', (entry, said) => {
  expect(targetSaid(entry, NAMES, 'since deleted')).toBe(said)
})
