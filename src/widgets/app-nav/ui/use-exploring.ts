import { isAt, useShownLocation } from '@/shared/lib'

export function useExploring(): boolean {
  const { pathname, search } = useShownLocation()
  return isAt(pathname, '/songs') && 'view' in search && search.view === 'explore'
}
