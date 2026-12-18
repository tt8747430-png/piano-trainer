import { isRecord } from '@/shared/lib'
import { NOTATION_RULES } from './piece-layout'

type Music = Record<string, unknown>

const isRule = (key: string) => NOTATION_RULES.some((rule) => rule === key)

const transposes = (music: Music) =>
  Array.isArray(music.staves) &&
  music.staves.some(
    (staff) =>
      isRecord(staff) && typeof staff.transposition === 'number' && staff.transposition !== 0,
  )

export function splitLayout(layout: Music): { readonly format: Music; readonly notation: Music } {
  const entries = Object.entries(layout)
  return {
    format: Object.fromEntries(entries.filter(([key]) => !isRule(key))),
    notation: Object.fromEntries(entries.filter(([key]) => isRule(key))),
  }
}

export function layoutSplit(music: Music): Music {
  if (!('layout' in music)) return music
  const { layout, ...rest } = music
  if (!isRecord(layout)) return rest
  const { format, notation } = splitLayout(layout)
  const score = transposes(rest) ? { pitch: 'written', ...format } : format
  return {
    ...rest,
    ...(Object.keys(notation).length > 0 ? { notation } : {}),
    ...(Object.keys(score).length > 0 ? { layouts: { score } } : {}),
  }
}

export const musicSplit = (music: unknown): unknown =>
  isRecord(music) ? layoutSplit(music) : music
