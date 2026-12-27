import i18n from 'i18next'
import { expect, it } from 'vitest'
import { localeReady } from '.'

it('brings the search words with the app, so typing never waits for them', async () => {
  await localeReady('ru')
  expect(i18n.hasResourceBundle('ru', 'search')).toBe(true)
})
