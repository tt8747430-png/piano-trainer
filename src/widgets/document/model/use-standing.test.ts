import { expect, it } from 'vitest'
import { standingRead } from './use-standing'

it.each([
  [
    { ok: true, value: {} },
    { published: true, unread: null },
  ],
  [
    { ok: false, reason: 'refused' },
    { published: false, unread: null },
  ],
  [
    { ok: false, reason: 'offline' },
    { published: null, unread: 'offline' },
  ],
  [
    { ok: false, reason: 'failed' },
    { published: null, unread: 'failed' },
  ],
] as const)('only a refusal means it was never published: %j', (answer, read) => {
  expect(standingRead(answer)).toEqual(read)
})
