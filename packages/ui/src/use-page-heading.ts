import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

export function usePageHeading<Heading extends HTMLElement>(title: string) {
  const { t } = useTranslation('common')
  const ref = useRef<Heading>(null)
  useEffect(() => {
    document.title = title ? t('pageTitle', { title }) : t('appName')
  }, [title, t])
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const focused = document.activeElement
      if (focused === null || focused === document.body) ref.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  return { ref, tabIndex: -1 } as const
}
