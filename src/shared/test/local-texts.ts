import { isLocalText, type LocalText } from '@/shared/i18n'

export function collectLocalTexts(value: unknown, path = ''): { path: string; text: LocalText }[] {
  if (isLocalText(value)) return [{ path, text: value }]
  if (typeof value !== 'object' || value === null) return []
  return Object.entries(value).flatMap(([key, child]) =>
    collectLocalTexts(child, path ? `${path}.${key}` : key),
  )
}
