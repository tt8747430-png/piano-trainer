import { noteName, parseNoteName, type Key, type SpelledNote } from '@/shared/lib/music'

const OPEN = ' open'

export const noteText = (spelled: SpelledNote): string => noteName(spelled)

export const noteOf = (text: string): SpelledNote | null => parseNoteName(text)

export const keyText = (key: Key): string =>
  noteName(key.tonic) + (key.minor ? 'm' : '') + (key.open ? OPEN : '')

export function keyOf(text: string): Key | null {
  const open = text.endsWith(OPEN)
  const name = open ? text.slice(0, -OPEN.length) : text
  const minor = name.endsWith('m')
  const tonic = parseNoteName(minor ? name.slice(0, -1) : name)
  if (!tonic) return null
  return open ? { tonic, minor, open: true } : { tonic, minor }
}
