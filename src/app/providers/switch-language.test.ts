import { expect, it } from 'vitest'
import { switchLanguage } from './switch-language'

it('stays in the language chosen last when the words of the one before arrive late', async () => {
  let arrive = () => {}
  const russian = new Promise<void>((resolve) => {
    arrive = resolve
  })
  const spoken: string[] = []
  const words = {
    ready: (locale: string) => (locale === 'ru' ? russian : Promise.resolve()),
    speak: (locale: string) => spoken.push(locale),
  }
  const leave = switchLanguage('ru', words)
  leave()
  switchLanguage('en', words)
  await Promise.resolve()
  arrive()
  await russian
  await Promise.resolve()
  expect(spoken).toEqual(['en'])
})
