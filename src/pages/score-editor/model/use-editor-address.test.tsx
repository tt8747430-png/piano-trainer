import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { readDraft } from '@/entities/piece'
import { createEditorStore } from '@/features/edit-score'
import { TICKS_PER_BEAT } from '@piano/music'
import { useEditorAddress } from './use-editor-address'

it('opens at the bar the Player was on, counting a pickup', async () => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C@1 F G'],
    }),
    () => undefined,
  )
  const Opened = () => {
    useEditorAddress(store, { bar: 2 })
    return null
  }
  const router = createRouter({
    routeTree: createRootRoute({ component: Opened }),
    history: createMemoryHistory(),
  })
  await render(<RouterProvider router={router} />)
  await expect.poll(() => store.getState().caret).toBe(TICKS_PER_BEAT)
})
