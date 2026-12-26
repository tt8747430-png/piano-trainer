import { useLocation } from '@tanstack/react-router'
import { isAt } from '@/shared/lib'

export function useExploring(): boolean {
  const { pathname, search } = useLocation()
  return isAt(pathname, '/songs') && 'view' in search && search.view === 'explore'
}
