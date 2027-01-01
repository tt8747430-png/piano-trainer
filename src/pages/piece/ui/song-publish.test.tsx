import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createLibraryStore, LibraryStoreProvider } from '@/entities/library'
import { pieceRecordBody, type ChartPiece } from '@/entities/piece'
import { useOriginalDraft } from '@/features/edit-score'
import type { ContentEditingPort } from '@/shared/api/content-editing'
import { EMPTY_CONTENT_EDITING } from '@/shared/api/content-editing/testing/empty'
import { allLocalesReady } from '@/shared/i18n'
import { AccountProvider } from '@/shared/lib/account'
import { signedOut, unsynced } from '@/shared/lib/account/testing/ports'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import '@/styles/index.css'
import { OriginalPublish } from './SongPublish'

await allLocalesReady()

const WALTZ: ChartPiece = {
  id: 'waltz',
  kind: 'song',
  title: 'Waltz',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G F C'],
}

const Publish = () => <OriginalPublish piece={WALTZ} draft={useOriginalDraft(WALTZ)} />

it('previews the title that will be published, not the published one', async () => {
  const renamed = pieceRecordBody({ ...WALTZ, title: 'Waltz in C' })
  const editing: ContentEditingPort = {
    ...EMPTY_CONTENT_EDITING,
    draft: () => Promise.resolve({ ok: true, value: { body: renamed, meta: {}, updatedAt: '' } }),
  }
  const auth = {
    ...signedOut,
    current: () =>
      Promise.resolve({ id: 'a', email: 'a@example.com', name: 'A', role: 'admin' } as const),
  }
  const router = createRouter({
    routeTree: createRootRoute({ component: Publish }),
    history: createMemoryHistory(),
  })
  await render(
    <AccountProvider auth={auth} sync={unsynced}>
      <ContentEditingProvider editing={editing}>
        <LibraryStoreProvider store={createLibraryStore()}>
          <RouterProvider router={router} />
        </LibraryStoreProvider>
      </ContentEditingProvider>
    </AccountProvider>,
  )
  await expect.element(page.getByText('Waltz in C', { exact: true })).toBeVisible()
})
