import { expect, test } from 'vitest'
import { createVisitMemory, forgetVisits } from './visit-memory'

test('a page keeps what it last read, one value for each source and key', () => {
  const memory = createVisitMemory<string>()
  const source = {}
  memory.keep(source, 'accounts', 'four')
  expect(memory.read(source, 'accounts')).toBe('four')
  expect(memory.read(source, 'errors')).toBeUndefined()
  expect(memory.read({}, 'accounts')).toBeUndefined()
})

test('another account starts with nothing remembered', () => {
  const memory = createVisitMemory<string>()
  const source = {}
  memory.keep(source, 'accounts', 'four')
  forgetVisits()
  expect(memory.read(source, 'accounts')).toBeUndefined()
})
