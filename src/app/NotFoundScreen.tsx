import { NotFoundPage, wayBackFrom } from '@/pages/not-found'
import { useLocation } from '@tanstack/react-router'
import { AppShell } from './AppShell'

export function NotFoundScreen() {
  const { pathname } = useLocation()
  return (
    <AppShell>
      <NotFoundPage way={wayBackFrom(pathname)} />
    </AppShell>
  )
}
