import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { setPaletteNames } from '@/features/preferences'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { KeyGrid, PaletteKey } from './palette-keys'

await allLocalesReady()

const drawn = async (names: boolean) => {
  const settings = createSettingsStore()
  setPaletteNames(settings, names)
  await render(
    <SettingsStoreProvider store={settings}>
      <KeyGrid label="Notes">
        <PaletteKey label="Staccato">·</PaletteKey>
      </KeyGrid>
    </SettingsStoreProvider>,
  )
  return page.getByRole('button', { name: 'Staccato' })
}

it('keeps a key’s name for screen readers only when names are off', async () => {
  await expect.element(await drawn(false)).not.toHaveTextContent('Staccato')
})

it('writes the name beside the sign when names are on', async () => {
  await expect.element(await drawn(true)).toHaveTextContent('·Staccato')
})
