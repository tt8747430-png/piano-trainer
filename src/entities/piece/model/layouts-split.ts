import { isRecord } from '@/shared/lib'
import { NOTATION_RULES } from './piece-layout'

const isRule = (key: string) => NOTATION_RULES.some((rule) => rule === key)

const transposes = (music: Record<string, unknown>) =>
  Array.isArray(music.staves) &&
  music.staves.some(
    (staff) =>
      isRecord(staff) && typeof staff.transposition === 'number' && staff.transposition !== 0,
  )

function splitLayout(layout: Record<string, unknown>): {
  readonly format: Record<string, unknown>
  readonly notation: Record<string, unknown>
} {
  const entries = Object.entries(layout)
  return {
    format: Object.fromEntries(entries.filter(([key]) => !isRule(key))),
    notation: Object.fromEntries(entries.filter(([key]) => isRule(key))),
  }
}

export function musicSplit(music: unknown): unknown {
  if (!isRecord(music) || !('layout' in music)) return music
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

const eachSplit = (list: unknown): unknown => (Array.isArray(list) ? list.map(musicSplit) : list)

const valuesSplit = (record: unknown, split: (value: unknown) => unknown): unknown =>
  isRecord(record)
    ? Object.fromEntries(Object.entries(record).map(([key, value]) => [key, split(value)]))
    : record

export function piecesLayoutsSplit(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { newLayout, ...rest } = saved
  const split = isRecord(newLayout) ? splitLayout(newLayout) : undefined
  return {
    ...rest,
    versions: valuesSplit(rest.versions, musicSplit),
    songs: eachSplit(rest.songs),
    ...(split ? { newLayout: split } : {}),
  }
}

export function historyLayoutsSplit(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  return {
    ...saved,
    moments: valuesSplit(saved.moments, (list) =>
      Array.isArray(list)
        ? list.map((moment) =>
            isRecord(moment) ? { ...moment, music: musicSplit(moment.music) } : moment,
          )
        : list,
    ),
  }
}
