import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { ReactNode } from 'react'
import { EMPTY_CONTENT_EDITING } from '@/shared/api/content-editing/testing/empty'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import { confirm } from '@piano/ui'
import { useContentRemoval } from './use-content-removal'

vi.mock('@piano/ui', { spy: true })

it.each([
  ['it is published', { ok: true, value: {} }, { typed: 'Minuet' }],
  ['nobody can say', { ok: false, reason: 'failed' }, { typed: 'Minuet' }],
  ['it never was published', { ok: false, reason: 'refused' }, {}],
] as const)('asks for the title to be typed unless %s', async (_, answer, typed) => {
  vi.mocked(confirm).mockResolvedValue(false)
  const editing = { ...EMPTY_CONTENT_EDITING, published: () => Promise.resolve(answer) }
  const { result } = await renderHook(
    () =>
      useContentRemoval({
        kind: 'piece',
        id: 'minuet',
        title: 'Minuet',
        enabled: true,
        onDeleted: () => undefined,
      }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ContentEditingProvider editing={editing}>{children}</ContentEditingProvider>
      ),
    },
  )
  await result.current()
  const asked = vi.mocked(confirm).mock.lastCall?.[0]
  expect({ typed: asked?.typed }).toEqual({ typed: undefined, ...typed })
})
