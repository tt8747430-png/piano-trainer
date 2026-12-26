import { useLocation } from '@tanstack/react-router'
import { isAt, isUnder } from '@/shared/lib'

export function useExploring(): boolean {
  const { pathname, search } = useLocation()
  if (isUnder(pathname, '/songs/public')) return true
  return isAt(pathname, '/songs') && 'view' in search && search.view === 'explore'
}
