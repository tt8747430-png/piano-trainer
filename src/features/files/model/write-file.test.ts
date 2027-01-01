import { expect, it } from 'vitest'
import { writeFile } from './write-file'

const broken = new Error('no room')

it.each([
  ['at once', () => undefined, ['written']],
  ['later', () => Promise.resolve(), ['written']],
  [
    'and throws at once',
    () => {
      throw broken
    },
    [broken],
  ],
  ['and fails later', () => Promise.reject(broken), [broken]],
])('says what came of a file that is written %s', async (_, write, said) => {
  const heard: unknown[] = []
  await writeFile(write, {
    written: () => heard.push('written'),
    failed: (error) => heard.push(error),
  })
  expect(heard).toEqual(said)
})
