import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { C_MAJOR } from '@/shared/lib/music'
import '@/styles/index.css'
import { KeySignaturePicker } from './KeySignaturePicker'

await allLocalesReady()

afterEach(() => i18n.changeLanguage('en'))

it('names each key as a Russian musician says it', async () => {
  await i18n.changeLanguage('ru')
  await render(<KeySignaturePicker value={C_MAJOR} onChange={() => {}} />)
  await expect.element(page.getByRole('button', { name: 'Ля мажор / Фа-диез минор' })).toBeVisible()
})
