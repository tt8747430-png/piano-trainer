import { Suspense } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { i18n } from '@/shared/i18n'
import { useIndexNames } from './use-index'

function Names() {
  const names = useIndexNames()
  return (
    <>
      <p>{names.interval('P5').names.join(' / ')}</p>
      <p>{names.pageNames('metronome').join(' / ')}</p>
    </>
  )
}

it("searches in both languages without the admin area's words, which are not kept offline", async () => {
  await render(
    <Suspense>
      <Names />
    </Suspense>,
  )
  await expect.element(page.getByText('Perfect fifth / Чистая квинта')).toBeVisible()
  expect(i18n.hasResourceBundle('ru', 'admin')).toBe(false)
})

it('knows the metronome by what is set in it, in both languages', async () => {
  await render(
    <Suspense>
      <Names />
    </Suspense>,
  )
  await expect.element(page.getByText(/Volume.*Громкость/)).toBeVisible()
})
