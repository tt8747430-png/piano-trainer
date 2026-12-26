import { Suspense } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { i18n } from '@/shared/i18n'
import { signatureKey } from '@/shared/lib/music'
import '@/styles/index.css'
import { KeyPicker } from './KeyPicker'

it('opens on a page that has not loaded the words of the editor', async () => {
  i18n.removeResourceBundle('en', 'editor')
  const waits: string[] = []
  function Waiting() {
    waits.push('waited')
    return null
  }
  await render(
    <Suspense fallback={<Waiting />}>
      <KeyPicker value={signatureKey(0, false)} onChange={() => {}} />
    </Suspense>,
  )
  await page.getByRole('button', { name: /^Key/ }).click()
  await expect.element(page.getByRole('dialog')).toBeVisible()
  expect(waits).toEqual([])
})
