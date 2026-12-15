import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

export function usePageHeading<Heading extends HTMLElement>(title: string) {
  const { t } = useTranslation('common')
  const app = t('appName')
  const ref = useRef<Heading>(null)
  useEffect(() => {
    document.title = title ? `${title} · ${app}` : app
  }, [title, app])
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const focused = document.activeElement
      if (focused === null || focused === document.body) ref.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  return { ref, tabIndex: -1 } as const
}
