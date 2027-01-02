import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'
import { NoGroups } from '@/shared/lib/groups/testing/no-groups'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { SharePlaylistSheet } from './SharePlaylistSheet'

const CLASS = {
  id: 'class',
  name: 'Piano class',
  picture: 'piano',
  paint: 'sky',
  mine: true,
  inviteCode: 'x',
  inviteOpen: false,
  members: 2,
}
const PLAYLIST = { playlistKey: 'songs', name: 'Songs', picture: 'piano', paint: 'sky', songs: [] }

it('leaves on a phone by Cancel, which keeps nothing, or by Save, which waits for a change and shares', async () => {
  await page.viewport(402, 874)
  await allLocalesReady()
  const share = vi.fn(() => Promise.resolve({ ok: true, value: undefined } as const))
  await render(
    <SignedIn>
      <NoGroups
        answers={{
          groups: () => Promise.resolve({ ok: true, value: [CLASS] }),
          shared: () => Promise.resolve({ ok: true, value: [] }),
          share,
        }}
      >
        <SharePlaylistSheet
          open
          onOpenChange={() => undefined}
          playlist={{ ...PLAYLIST, complete: true }}
        />
      </NoGroups>
    </SignedIn>,
  )
  const save = page.getByRole('button', { name: 'Save' })
  const group = page.getByRole('checkbox', { name: 'Piano class' })
  await expect.element(group).toBeVisible()
  await expect.element(save).toHaveAttribute('aria-disabled', 'true')
  await group.click()
  await expect.element(page.getByRole('button', { name: 'Cancel' })).toBeVisible()
  expect(page.getByRole('button', { name: 'Done' }).elements()).toHaveLength(0)
  await save.click()
  await expect.poll(() => share.mock.calls.length).toBe(1)
})

it('makes a group in the window itself and shares the playlist with it', async () => {
  await allLocalesReady()
  const share = vi.fn(() => Promise.resolve({ ok: true, value: undefined } as const))
  const none = () => Promise.resolve({ ok: true, value: [] } as const)
  await render(
    <SignedIn>
      <NoGroups
        answers={{
          groups: none,
          shared: none,
          create: (name) => Promise.resolve({ ok: true, value: { ...CLASS, name } }),
          share,
        }}
      >
        <SharePlaylistSheet
          open
          onOpenChange={() => undefined}
          playlist={{ ...PLAYLIST, complete: true }}
        />
      </NoGroups>
    </SignedIn>,
  )
  await page.getByRole('button', { name: 'New group' }).click()
  await page.getByRole('textbox', { name: 'Name' }).fill('Sunday choir')
  await page.getByRole('button', { name: 'Create' }).click()
  await expect.element(page.getByRole('checkbox', { name: 'Sunday choir' })).toBeChecked()
  await page.getByRole('button', { name: 'Save' }).click()
  await expect.poll(() => share.mock.calls).toEqual([['class', PLAYLIST, false]])
})
