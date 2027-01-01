import { expect, it, vi } from 'vitest'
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
    failed: () => spoken.push('failed'),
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

it('says so when the words did not arrive, unless another language was chosen since', async () => {
  const failed = vi.fn()
  const words = {
    ready: () => Promise.reject(new Error('offline')),
    speak: () => undefined,
    failed,
  }
  switchLanguage('ru', words)()
  await new Promise((done) => setTimeout(done))
  expect(failed).not.toHaveBeenCalled()
  switchLanguage('ru', words)
  await new Promise((done) => setTimeout(done))
  expect(failed).toHaveBeenCalledOnce()
})
