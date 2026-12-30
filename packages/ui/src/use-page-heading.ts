import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useEmbeddedPage } from './lib/embedded-page'

export function usePageHeading<Heading extends HTMLElement>(title: string) {
  const { t } = useTranslation('common')
  const embedded = useEmbeddedPage()
  const ref = useRef<Heading>(null)
  useEffect(() => {
    if (embedded) return
    document.title = title ? t('pageTitle', { title }) : t('appName')
  }, [title, t, embedded])
  useEffect(() => {
    if (embedded) return
    const frame = requestAnimationFrame(() => {
      const focused = document.activeElement
      if (focused === null || focused === document.body) ref.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [title, embedded])
  return { ref, tabIndex: -1 } as const
}
