import { localDay } from '@/entities/progress'
import { useNow } from '@/shared/lib'

export function useToday(): string {
  return localDay(new Date(useNow()))
}
