import { use, useState, useSyncExternalStore } from 'react'

import { createAppUpdate, type AppUpdate, type UpdateStatus } from './app-update'
import { AppUpdateContext } from './update-context'

export function useAppUpdate(): {
  status: UpdateStatus
  check: () => void
  install: () => void
  update: AppUpdate
} {
  const [own] = useState(() => createAppUpdate())
  const update = use(AppUpdateContext) ?? own
  const status = useSyncExternalStore(update.subscribe, update.status, update.status)
  return { status, check: () => void update.check(), install: () => update.install(), update }
}
