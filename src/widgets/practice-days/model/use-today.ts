import { useNow, localDay } from '@/shared/lib'

export function useToday(): string {
  return localDay(new Date(useNow()))
}
