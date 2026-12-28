import { expect, it } from 'vitest'
import { ROLES_BY_JOB, ROLES_WITHOUT_A_JOB } from './colours'

it('gives every colour role one job', () => {
  expect(ROLES_WITHOUT_A_JOB).toEqual([])
  const listed = ROLES_BY_JOB.flatMap(({ roles }) => roles.map(({ name }) => name))
  expect(listed).toHaveLength(new Set(listed).size)
  expect(ROLES_BY_JOB.filter(({ roles }) => roles.length === 0)).toEqual([])
})
