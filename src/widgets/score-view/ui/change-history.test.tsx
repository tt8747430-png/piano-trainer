import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { Moment } from '@/entities/piece'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { ChangeHistory } from './ChangeHistory'

await allLocalesReady()

const at = Date.now()
const music = { key: 'C', meter: '4/4', tempo: 80, pattern: 'r1', lines: ['{verse} C F'] } as const
const CHANGED: Moment = { at, music, added: 1, removed: 0, bars: [0] }
const CREATED: Moment = { at, music, added: 0, removed: 0, bars: [], created: true }

it('opens the song as it was before a first edit saved in the same instant', async () => {
  const onRestore = vi.fn<(moment: Moment) => void>()
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <ChangeHistory
        open
        onOpenChange={() => {}}
        title="Waltz"
        moments={[CHANGED, CREATED]}
        onRestore={onRestore}
      />
    </SettingsStoreProvider>,
  )
  await page.getByRole('option').last().click()
  await expect
    .poll(() =>
      page
        .getByRole('option')
        .elements()
        .map((each) => each.getAttribute('aria-selected')),
    )
    .toEqual(['false', 'true'])
  await page.getByRole('button', { name: 'Restore' }).click()
  expect(onRestore).toHaveBeenCalledWith(CREATED)
})
