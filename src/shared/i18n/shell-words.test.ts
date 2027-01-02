import i18n from 'i18next'
import { expect, it } from 'vitest'
import { localeReady, preloadWords } from '.'

it('brings the search words with the app, so typing never waits for them', async () => {
  await localeReady('ru')
  expect(i18n.hasResourceBundle('ru', 'search')).toBe(true)
})

it('fetches a page’s words in the language that is coming', async () => {
  await i18n.changeLanguage('en')
  i18n.removeResourceBundle('ru', 'quiz')
  const coming = localeReady('ru')
  await preloadWords(['quiz'])
  await coming
  expect(i18n.hasResourceBundle('ru', 'quiz')).toBe(true)
  await i18n.changeLanguage('en')
})
