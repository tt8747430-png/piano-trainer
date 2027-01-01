import '@/styles/index.css'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { AskHost } from '@piano/ui'
import { DraftHistoryRows, PublishDraftButton } from './DraftBar'

await allLocalesReady()

const done = () => Promise.resolve({ ok: true, value: undefined } as const)

const draft = (drafted: boolean) => ({
  drafted,
  saved: 'saved' as const,
  publish: () => Promise.resolve({ ok: true, value: '1' } as const),
  reopen: () => undefined,
  keepMine: async () => undefined,
  discard: done,
  restore: done,
  versions: () => Promise.resolve({ ok: true, value: [] } as const),
})

it('offers Publish only when something is not published, and says so in words otherwise', async () => {
  const shown = (drafted: boolean) => (
    <PublishDraftButton draft={draft(drafted)} unreadable="" onReset={() => undefined} />
  )
  const screen = await render(shown(false))
  await expect.element(page.getByRole('status')).toHaveTextContent('All changes published')
  await expect.element(page.getByRole('button')).not.toBeInTheDocument()

  await screen.rerender(shown(true))
  await expect.element(page.getByRole('status')).toHaveTextContent('Saved · not published')
  await expect.element(page.getByRole('button', { name: 'Publish' })).toBeEnabled()
})

it('asks before an earlier version goes to every learner', async () => {
  const restore = vi.fn(done)
  const versions = [
    { version: '2', publishedAt: '2026-12-02T10:00:00Z' },
    { version: '1', publishedAt: '2026-12-01T10:00:00Z' },
  ]
  await render(
    <>
      <DraftHistoryRows
        draft={{
          ...draft(false),
          restore,
          versions: () => Promise.resolve({ ok: true, value: versions } as const),
        }}
        title="Finding home"
        status={undefined}
        unreadable=""
        onReset={() => undefined}
      />
      <AskHost />
    </>,
  )
  await page.getByRole('button', { name: 'Versions' }).click()
  await page.getByRole('button', { name: 'Restore' }).click()
  await expect.element(page.getByText('Restore this version?')).toBeVisible()
  expect(restore).not.toHaveBeenCalled()
  await page.getByRole('button', { name: 'Restore' }).click()
  await vi.waitFor(() => expect(restore).toHaveBeenCalledExactlyOnceWith('1'))
})
