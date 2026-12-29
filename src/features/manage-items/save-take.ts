import { freshNumber } from '@/shared/lib'
import { takeId, type Take, type TakeId, type TakesStore } from '@/entities/take'

export function saveTake(store: TakesStore, take: Omit<Take, 'id'>): TakeId {
  const id = takeId(freshNumber())
  store.setState(({ takes }) => ({ takes: [...takes, { id, ...take }] }))
  return id
}
