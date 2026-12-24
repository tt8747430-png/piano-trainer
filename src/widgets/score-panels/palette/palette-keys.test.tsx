import { expect, it } from 'vitest'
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
  const { container } = await render(
    <SettingsStoreProvider store={settings}>
      <KeyGrid label="Notes">
        <PaletteKey label="Staccato">·</PaletteKey>
      </KeyGrid>
    </SettingsStoreProvider>,
  )
  const name = [...container.querySelectorAll('button span')].find(
    (span) => span.textContent === 'Staccato',
  )
  return name?.getBoundingClientRect().width
}

it('keeps a key’s name for screen readers only when names are off', async () => {
  expect(await drawn(false)).toBeLessThanOrEqual(1)
})

it('writes the name beside the sign when names are on', async () => {
  expect(await drawn(true)).toBeGreaterThan(40)
})
