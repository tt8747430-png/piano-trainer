import { useRouterState } from '@tanstack/react-router'
import { createContext, use, useEffect } from 'react'
import type { AdminSection } from './sections'

export type AdminCounts = Partial<Readonly<Record<AdminSection, number>>>

interface SettingsDialogPlace {
  readonly path: string
  readonly showCounts: (counts: AdminCounts) => void
}

export const SettingsDialogContext = createContext<SettingsDialogPlace | null>(null)

export function useSettingsDialog(): SettingsDialogPlace | null {
  return use(SettingsDialogContext)
}

export function useSettingsPath(): string {
  const dialog = useSettingsDialog()
  const path = useRouterState({ select: (state) => state.location.pathname })
  return dialog?.path ?? path
}

export function useAdminNavCounts(counts: AdminCounts | null) {
  const dialog = useSettingsDialog()
  const show = dialog?.showCounts
  useEffect(() => {
    if (show && counts) show(counts)
  }, [show, counts])
}
