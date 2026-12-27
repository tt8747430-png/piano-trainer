import { useNavigate } from '@tanstack/react-router'
import { useCallback } from 'react'
import { IN_PLACE } from './in-place'

export interface QueryView {
  readonly q: string
}

export function useSetSearch<View extends object>(): (change: Partial<View>) => void {
  const navigate = useNavigate()
  return useCallback(
    (change) => void navigate({ to: '.', search: (prev) => ({ ...prev, ...change }), ...IN_PLACE }),
    [navigate],
  )
}
