import { midi, parseNoteName, PIANO, type Midi, type SpelledNote } from '@/shared/lib/music'

export const valueOr = <T>(is: (value: unknown) => value is T, raw: unknown, fallback: T): T =>
  is(raw) ? raw : fallback

export function readText(raw: unknown, fallback: string): string {
  return typeof raw === 'string' ? raw : typeof raw === 'number' ? String(raw) : fallback
}

export function wholeIn<F>(raw: unknown, min: number, max: number, fallback: F): number | F {
  const value = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : raw
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
    ? value
    : fallback
}

export function readNote(raw: unknown): SpelledNote | null {
  const note = typeof raw === 'string' ? parseNoteName(raw) : null
  return note && Math.abs(note.accidental) <= 1 ? note : null
}

export function readKeyList(raw: unknown): Midi[] {
  const written = typeof raw === 'number' ? [raw] : typeof raw === 'string' ? raw.split('-') : []
  const keys = written
    .map(Number)
    .filter((key) => Number.isInteger(key) && key >= PIANO.from && key <= PIANO.to)
  return [...new Set(keys)].sort((a, b) => a - b).map((key) => midi(key))
}

export const keyListParam = (keys: readonly Midi[]): string =>
  [...new Set(keys)].sort((a, b) => a - b).join('-')
