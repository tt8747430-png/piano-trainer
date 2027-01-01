import { expect, it } from 'vitest'
import { EMPTY_CONTENT_EDITING } from '@/shared/api/content-editing/testing/empty'
import { KEY_TAKEN } from '@/shared/api/network'
import { createNamed } from './create-named'

const made = (kept: readonly string[]) =>
  createNamed(
    {
      ...EMPTY_CONTENT_EDITING,
      create: (_, id) =>
        Promise.resolve(
          kept.includes(id)
            ? { ok: false, reason: 'refused', code: KEY_TAKEN }
            : { ok: true, value: undefined },
        ),
    },
    {
      kind: 'lesson',
      name: 'Left hand',
      fallback: 'lesson',
      taken: (id) => id === 'left-hand',
      address: (id) => `course-a/${id}`,
      draft: () => ({ body: {}, meta: {} }),
    },
  )

it('takes the next free name when the server still holds one that is gone from the page', async () => {
  expect(await made(['course-a/left-hand-2'])).toEqual({ ok: true, value: 'left-hand-3' })
})
