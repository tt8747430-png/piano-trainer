import { useEveryLocale } from '@/shared/i18n'
import type { VersionName } from './commands'

export function useVersionName(): VersionName {
  const everyLocale = useEveryLocale('learn')
  return (n) => everyLocale((words) => words('edit.doc.version', { n }))
}
