import { useSyncExternalStore } from 'react'
import { SLOT_HOOK } from './lib/dom-hooks'
import { useEmbeddedPage } from './lib/embedded-page'

function subscribe(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true })
  window.addEventListener('resize', onChange)
  return () => {
    window.removeEventListener('scroll', onChange)
    window.removeEventListener('resize', onChange)
  }
}

const none = () => null

function titleUnderBar(): string | null {
  const bar = document.querySelector(SLOT_HOOK.is('screen-bar'))
  const title = document.querySelector(SLOT_HOOK.is('printed-title'))
  if (!bar || !title) return null
  const box = title.getBoundingClientRect()
  return box.height > 0 && box.bottom <= bar.getBoundingClientRect().bottom
    ? title.textContent
    : null
}

export const useFoldedTitle = (): string | null =>
  useSyncExternalStore(subscribe, useEmbeddedPage() ? none : titleUnderBar)
