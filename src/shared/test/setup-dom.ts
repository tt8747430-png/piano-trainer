import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { i18n } from '@/shared/i18n'
import { safeLocalStorage } from '@/shared/lib/safe-storage'
import { confirmQueue } from '@/shared/ui/confirm'
import { stubIntersectionObserver } from './intersection'
import { stubMatchMedia } from './match-media'
import { stubServiceWorker } from './pwa-register'
import { stubResizeObserver } from './resize'
import { watchTrees } from './trees'

configure({ asyncUtilTimeout: 5_000 })

const scrollWindow = vi.fn()
const scrollElement = vi.fn()
const scrollElementBy = vi.fn()
const scrollIntoView = vi.fn()
const setPointerCapture = vi.fn()
const releasePointerCapture = vi.fn()
const hasPointerCapture = vi.fn()

export function setUpDom() {
  let takeTreesApart = () => {}
  safeLocalStorage()

  beforeEach(() => {
    takeTreesApart = watchTrees()
    stubMatchMedia({ dark: false })
    stubServiceWorker({ waiting: false })
    stubIntersectionObserver({ visible: true })
    stubResizeObserver()
    window.scrollTo = scrollWindow.mockReset()
    Element.prototype.scrollTo = scrollElement.mockReset()
    Element.prototype.scrollBy = scrollElementBy.mockReset()
    Element.prototype.scrollIntoView = scrollIntoView.mockReset()
    Element.prototype.setPointerCapture = setPointerCapture.mockReset()
    Element.prototype.releasePointerCapture = releasePointerCapture.mockReset()
    Element.prototype.hasPointerCapture = hasPointerCapture.mockReset().mockReturnValue(false)
  })

  afterEach(async () => {
    confirmQueue.answer(false)
    cleanup()
    vi.restoreAllMocks()
    vi.clearAllMocks()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    await i18n.changeLanguage('en')
    localStorage.clear()
    delete document.documentElement.dataset.theme
    document.documentElement.lang = 'en'
    vi.useRealTimers()
    document.body.replaceChildren()
    for (const element of [document.documentElement, document.body]) {
      for (const name of ['style', 'inert', 'aria-hidden', 'data-base-ui-scroll-locked'])
        element.removeAttribute(name)
    }
    takeTreesApart()
  })
}
