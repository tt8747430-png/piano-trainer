import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { PublishedVersionsDialog } from './PublishedVersionsDialog'

await allLocalesReady()

const nothing = () => undefined
const KEPT = [
  { version: '3', publishedAt: '2026-12-12T10:00:00Z' },
  { version: '2', publishedAt: '2026-11-04T10:00:00Z' },
  { version: '1', publishedAt: '2026-10-05T10:00:00Z' },
]
const kept = () => Promise.resolve({ ok: true, value: KEPT } as const)
const shown = { open: true, onOpenChange: nothing, title: 'Song', versions: kept }

const restoreOf = (date: RegExp) =>
  page.getByRole('listitem').filter({ hasText: date }).getByRole('button', { name: 'Restore' })

it('tells one Restore from another by its date', async () => {
  await render(<PublishedVersionsDialog {...shown} onRestore={nothing} />)
  await expect.element(restoreOf(/Nov/)).toHaveAccessibleDescription(/4\u00a0Nov\u00a02026/)
  await expect.element(restoreOf(/Oct/)).toHaveAccessibleDescription(/5\u00a0Oct\u00a02026/)
})

it('says so when the versions can’t be read, and reads them again when asked', async () => {
  const versions = vi.fn(kept).mockRejectedValueOnce(new Error('no answer'))
  await render(<PublishedVersionsDialog {...shown} versions={versions} onRestore={nothing} />)
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect.element(restoreOf(/Nov/)).toBeVisible()
  expect(versions).toHaveBeenCalledTimes(2)
})
