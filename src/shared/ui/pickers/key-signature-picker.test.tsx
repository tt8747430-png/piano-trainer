import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { C_MAJOR, signatureKey } from '@/shared/lib/music'
import '@/styles/index.css'
import { KeySignaturePicker } from './KeySignaturePicker'

await allLocalesReady()

afterEach(() => i18n.changeLanguage('en'))

it('names each key as a Russian musician says it', async () => {
  await i18n.changeLanguage('ru')
  await render(<KeySignaturePicker value={C_MAJOR} onChange={() => {}} />)
  await expect.element(page.getByRole('button', { name: 'Ля мажор', exact: true })).toBeVisible()
})

it('offers no minor where the music has only one mode', async () => {
  await render(<KeySignaturePicker value={C_MAJOR} onChange={() => {}} oneMode />)
  await expect.element(page.getByRole('button', { name: 'C major', exact: true })).toBeVisible()
  expect(page.getByText('Minor', { exact: true }).query()).toBeNull()
})

it('names only the keys of the chosen mode', async () => {
  await render(<KeySignaturePicker value={signatureKey(0, true)} onChange={() => {}} />)
  await expect.element(page.getByRole('button', { name: 'F♯ minor', exact: true })).toBeVisible()
  expect(page.getByRole('button', { name: /major/ }).query()).toBeNull()
})
