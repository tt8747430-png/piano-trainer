import { useLocation, useRouter } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

const show = (row: Element) => row.scrollIntoView({ block: 'center' })

export function useFoundRow(): void {
  const router = useRouter()
  const found = useLocation({ select: ({ state }) => state.foundSetting })
  const visit = useLocation({ select: ({ state }) => state.__TSR_key })
  const shown = useRef<{ readonly visit: string | undefined; readonly row: Element } | null>(null)
  useEffect(() => {
    if (shown.current && shown.current.visit !== visit) {
      shown.current.row.removeAttribute('data-found')
      shown.current = null
    }
    if (found === undefined || shown.current) return
    const row = document.querySelector(`[data-setting="${CSS.escape(found)}"]`)
    if (!row) return
    row.setAttribute('data-found', '')
    show(row)
    shown.current = { visit, row }
  })
  useEffect(
    () =>
      router.subscribe('onRendered', () => {
        if (shown.current) show(shown.current.row)
      }),
    [router],
  )
}
