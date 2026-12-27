import { useLocale } from '@piano/ui/lib'
import { localText } from '@/shared/i18n'
import { usePatterns } from '../model/patterns'

export function usePatternName(): (id: string) => string | undefined {
  const patterns = usePatterns()
  const locale = useLocale()
  return (id) => {
    const entry = patterns.find((pattern) => pattern.id === id)
    return entry ? localText(entry.name, locale) : undefined
  }
}
