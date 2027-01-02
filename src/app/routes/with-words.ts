import { preloadWords } from '@/shared/i18n'
import type { FlatNamespace } from 'i18next'

export function withWords<M>(code: Promise<M>, namespaces: readonly FlatNamespace[]): Promise<M> {
  return Promise.all([code, preloadWords(namespaces).catch(() => undefined)]).then(
    ([module]) => module,
  )
}

export const settingsScreens = () =>
  withWords(import('./settings-screens'), ['account', 'quiz', 'music', 'player', 'learn'])
export const designScreens = () => withWords(import('@/pages/design-system'), ['design'])
export const adminScreens = () => withWords(import('@/pages/admin'), ['admin', 'songs'])
