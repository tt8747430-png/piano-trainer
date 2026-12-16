import { useCallback } from 'react'
import { useProgressStoreApi, type FirstId } from '@/entities/progress'
import { recordFirst } from './record-time'

export function useRecordFirst(first: FirstId): () => void {
  const store = useProgressStoreApi()
  return useCallback(() => recordFirst(store, first, new Date()), [store, first])
}
