import { useRouterState } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useSettingsStoreApi } from '@/entities/settings'
import { notePracticeOpened } from '@/features/set-preference'
import { practicePageAt } from '../model/practice-pages'

export function usePracticeVisits(): void {
  const store = useSettingsStoreApi()
  const page = useRouterState({ select: (state) => practicePageAt(state.location.pathname) })
  useEffect(() => {
    if (page) notePracticeOpened(store, page)
  }, [page, store])
}
