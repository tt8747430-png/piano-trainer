import type { Take } from '@/entities/take'
import { useLocale } from '@/shared/i18n'
import { momentSaid } from '@/shared/lib'

export function useTakeMade(take: Take): string {
  return momentSaid(take.made, useLocale())
}

export function useTakeTitle(take: Take): string {
  const made = useTakeMade(take)
  return take.name ?? made
}
