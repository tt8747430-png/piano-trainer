import type { ReactNode } from 'react'

import type { AppUpdate } from './app-update'
import { AppUpdateContext } from './update-context'

export function AppUpdateProvider({
  update,
  children,
}: {
  update: AppUpdate
  children: ReactNode
}) {
  return <AppUpdateContext value={update}>{children}</AppUpdateContext>
}
