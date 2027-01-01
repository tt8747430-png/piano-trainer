import { expect, it } from 'vitest'
import { fileTitle } from './download-file'

it.each([
  ['Minuet: in G/1', 'Minuet- in G-1'],
  ['  Night?  ', 'Night'],
  ['.hidden', 'hidden'],
  ['???', 'Piano Trainer'],
  ['', 'Piano Trainer'],
])('names the file of %j %j', (title, name) => {
  expect(fileTitle(title)).toBe(name)
})
