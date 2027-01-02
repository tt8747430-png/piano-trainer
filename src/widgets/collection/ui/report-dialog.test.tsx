import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSupabasePublicLibrary } from '@/shared/api/public-library'
import { allLocalesReady } from '@/shared/i18n'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { PublicLibraryProvider } from '@/shared/lib/public-library'
import '@/styles/index.css'
import { ReportDialog } from './ReportDialog'

await allLocalesReady()

const waiting: ((outcome: 'sent' | 'already') => void)[] = []
const library = {
  ...createSupabasePublicLibrary(() => Promise.reject(new Error('no server'))),
  report: () =>
    new Promise<{ ok: true; value: 'sent' | 'already' }>((done) => {
      waiting.push((value) => done({ ok: true, value }))
    }),
}

function Songs() {
  const [itemId, setItemId] = useState('')
  const [open, setOpen] = useState(false)
  return (
    <SignedIn>
      <PublicLibraryProvider library={library}>
        {['First', 'Second'].map((song) => (
          <button
            key={song}
            type="button"
            onClick={() => {
              setItemId(song)
              setOpen(true)
            }}
          >
            {song}
          </button>
        ))}
        <ReportDialog itemId={itemId} kind="song" open={open} onOpenChange={setOpen} />
      </PublicLibraryProvider>
    </SignedIn>
  )
}

const opened = async () => {
  const router = createRouter({
    routeTree: createRootRoute({ component: Songs }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(<RouterProvider router={router} />)
}

it('keeps what is written about one song out of the report on the next', async () => {
  await opened()
  const note = page.getByRole('textbox')
  const report = async (song: string) => {
    await page.getByRole('button', { name: song }).click()
    await expect.element(note).toBeVisible()
  }
  const cancel = async () => {
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect.element(note).not.toBeInTheDocument()
  }
  await report('First')
  await note.fill('Wrong key')
  await cancel()
  await report('First')
  await expect.element(note).toHaveValue('Wrong key')
  await cancel()
  await report('Second')
  await expect.element(note).toHaveValue('')
})

it('says when a report was sent before', async () => {
  await opened()
  await page.getByRole('button', { name: 'First' }).click()
  await page.getByRole('button', { name: 'Send report' }).click()
  waiting.pop()?.('already')
  await expect.element(page.getByText(/already reported this/)).toBeVisible()
})
