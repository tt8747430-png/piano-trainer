import { expect, it } from 'vitest'
import { FIRST_FLOW, isMovementOf, movementKey } from './flows'

const movement = (id: string) => ({ flow: { id, before: [], after: [] } })

it('keeps the song’s own key for its first movement, so what was saved stays found', () => {
  expect(movementKey('sonata', {})).toBe('sonata')
  expect(movementKey('sonata', movement(FIRST_FLOW))).toBe('sonata')
})

it('gives every other movement a key of its own, told apart from other songs', () => {
  const second = movementKey('sonata', movement('f2'))
  expect(second).not.toBe(movementKey('sonata', movement('f3')))
  expect(isMovementOf(second, 'sonata')).toBe(true)
  expect(isMovementOf('sonata', 'sonata')).toBe(true)
  expect(isMovementOf('sonata-2', 'sonata')).toBe(false)
})
