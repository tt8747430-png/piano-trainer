import type { BackendModule } from 'i18next'
import { expect, it, vi } from 'vitest'
import { i18n, preloadWords } from './index'

it('asks again for words whose download failed', async () => {
  i18n.removeResourceBundle('en', 'quiz')
  const backend: BackendModule = i18n.services.backendConnector.backend
  vi.spyOn(backend, 'read').mockImplementationOnce((_locale, _namespace, done) =>
    done(new Error('offline'), false),
  )
  await expect(preloadWords(['quiz'])).rejects.toThrow('offline')
  await preloadWords(['quiz'])
  expect(i18n.hasResourceBundle('en', 'quiz')).toBe(true)
})
