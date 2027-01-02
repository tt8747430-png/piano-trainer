import type { ReactNode } from 'react'
import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { SOURCE_CHANGED } from '@/shared/api/content-sources'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import { ContentSourcesProvider } from '@/shared/lib/content-sources'
import { editedLesson, LESSON, LESSON_ROW } from '../testing/rows'
import { fakeServer } from '../testing/server'
import { useTextEditor } from './use-text-editor'

const ID = LESSON_ROW.id

async function opened() {
  const server = fakeServer()
  server.publish('lesson', ID, LESSON)
  const open = async () => {
    const { result, act } = await renderHook(() => useTextEditor('lesson', ID), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ContentEditingProvider editing={server.editing}>
          <ContentSourcesProvider sources={server.sources}>{children}</ContentSourcesProvider>
        </ContentEditingProvider>
      ),
    })
    await expect.poll(() => result.current.load.state).toBe('ready')
    return { result, act }
  }
  return { server, open }
}

it('never puts an older text back over one published elsewhere since it was opened', async () => {
  const { server, open } = await opened()
  const { result, act } = await open()
  await act(async () => void (await result.current.publish()))
  const newer = editedLesson('Published on another laptop.')
  await server.editing.saveDraft('lesson', ID, { body: newer, meta: {}, updatedAt: '' }, [])
  await server.editing.publish('lesson', ID, { after: ['page'] })

  const outcomes: unknown[] = []
  await act(async () => void outcomes.push(await result.current.publish()))
  expect(outcomes[0]).toMatchObject({ kind: 'failed', code: SOURCE_CHANGED })
  expect(server.items.get(server.key('lesson', ID))).toStrictEqual(newer)
  expect(server.drafts.size).toBe(0)
})

it('knows whether what it shows is published', async () => {
  const { open } = await opened()
  const { result, act } = await open()
  expect(result.current.kept.published).toBe(true)
  await act(() => result.current.write(`${result.current.source}\nOne more.\n`))
  await act(() => result.current.save())
  expect(result.current.kept.published).toBe(false)
})
