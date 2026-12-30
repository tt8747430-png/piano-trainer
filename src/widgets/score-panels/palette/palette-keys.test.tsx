import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { setPaletteNames } from '@/features/preferences'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { KeyGrid, PaletteKey, TermKey } from './palette-keys'

await allLocalesReady()

const drawn = async (names: boolean) => {
  const settings = createSettingsStore()
  setPaletteNames(settings, names)
  await render(
    <SettingsStoreProvider store={settings}>
      <KeyGrid label="Notes">
        <PaletteKey label="Staccato">·</PaletteKey>
        <TermKey label="Largo" term="Largo" meaning="Broad" onClick={() => {}} />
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

it('writes what a printed word means, not the word twice', async () => {
  await drawn(true)
  const largo = page.getByRole('button', { name: 'Largo' })
  await expect.element(largo).toHaveTextContent('LargoBroad')
})

it('draws a chosen key’s sign in the colour made for the chosen blue', async () => {
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <KeyGrid label="Notes">
        <PaletteKey label="Staccato" pressed>
          ·
        </PaletteKey>
      </KeyGrid>
      <p className="text-primary-foreground">white</p>
    </SettingsStoreProvider>,
  )
  const white = getComputedStyle(page.getByText('white').element()).color
  await expect.element(page.getByRole('button', { name: 'Staccato' })).toHaveStyle({ color: white })
})
