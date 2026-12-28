import '@/styles/index.css'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { PublishDraftButton } from './DraftBar'

await allLocalesReady()

const done = () => Promise.resolve({ ok: true, value: undefined } as const)

const draft = (drafted: boolean) => ({
  drafted,
  saved: 'saved' as const,
  publish: () => Promise.resolve({ ok: true, value: '1' } as const),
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
