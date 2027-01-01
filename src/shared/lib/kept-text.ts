import type { LocalText } from '@piano/ui/lib'
import { isRecord, isText } from './saved'

type Keep = (text: string) => string | null

export const nameWithin =
  (most: number): Keep =>
  (text) => {
    const name = text.trim()
    return name.length > 0 && name.length <= most ? name : null
  }

export function keptText(value: unknown, keep: Keep): LocalText | null {
  if (!isRecord(value)) return null
  const kept = (text: unknown) => (isText(text) ? keep(text) : null)
  const en = kept(value['en'])
  const ru = kept(value['ru'])
  return en === null || ru === null ? null : { en, ru }
}
