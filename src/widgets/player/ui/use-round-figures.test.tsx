import { afterEach, expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { useRoundFigures } from './use-round-figures'

afterEach(() => i18n.changeLanguage('en'))

it.each([
  ['en', 1, 'Card'],
  ['en', 10, 'Cards'],
  ['ru', 1, 'Карточка'],
  ['ru', 3, 'Карточки'],
  ['ru', 10, 'Карточек'],
])('names the cards of a round by their number: %s, %i', async (locale, cards, label) => {
  await allLocalesReady()
  await i18n.changeLanguage(locale)
  const { result } = await renderHook(() => useRoundFigures())
  expect(result.current.ofCards(cards, 2000)[0]).toEqual({ figure: String(cards), label })
})
