import { isRecord, unchangedSave } from '@/shared/lib'
import { NOTATION_RULES } from './piece-layout'
import { layoutsDoubled, ticksDoubled } from './ticks-doubled'

type Music = Record<string, unknown>

function withMusic(saved: unknown, change: (music: Music) => Music): unknown {
  if (!isRecord(saved)) return saved
  const { versions, songs } = saved
  return {
    ...saved,
    ...(isRecord(versions)
      ? {
          versions: Object.fromEntries(
            Object.entries(versions).map(([id, music]) => [
              id,
              isRecord(music) ? change(music) : music,
            ]),
          ),
        }
      : {}),
    ...(Array.isArray(songs)
      ? { songs: songs.map((song: unknown) => (isRecord(song) ? change(song) : song)) }
      : {}),
  }
}

export const leadSheetForHiddenPiano = (saved: unknown): unknown =>
  withMusic(saved, ({ hidden, ...music }) =>
    Array.isArray(hidden) && hidden.includes('piano') ? { ...music, leadSheet: true } : music,
  )

export const melodyBecomesStaff = (saved: unknown): unknown =>
  withMusic(saved, ({ melody, lyricsOn, ...music }) => ({
    ...music,
    ...(typeof melody === 'string' ? { staves: [{ notes: melody }] } : {}),
    ...(lyricsOn === 'melody' ? { lyricsOn: 0 } : lyricsOn === undefined ? {} : { lyricsOn }),
  }))

export const commonTimeBecomesTimeSymbol = (saved: unknown): unknown =>
  withMusic(saved, ({ commonTime, ...music }) =>
    commonTime === true ? { ...music, timeSymbol: true } : music,
  )

const STAFF_MM_AT_FULL_SIZE = 7

export const staffSizeInMillimetres = (saved: unknown): unknown =>
  withMusic(saved, (music) => {
    const { layout } = music
    if (!isRecord(layout) || typeof layout.staffSize !== 'number') return music
    const millimetres = Math.round((layout.staffSize * STAFF_MM_AT_FULL_SIZE) / 10) / 10
    return { ...music, layout: { ...layout, staffSize: millimetres } }
  })

const ADDED_BEFORE_KEPT = new Date(0).toISOString()

export function personalSongsAddedLongAgo(saved: unknown): unknown {
  if (!isRecord(saved) || !Array.isArray(saved.songs)) return saved
  return {
    ...saved,
    songs: saved.songs.map((song: unknown) =>
      isRecord(song) && song.added === undefined ? { ...song, added: ADDED_BEFORE_KEPT } : song,
    ),
  }
}

const isRule = (key: string) => NOTATION_RULES.some((rule) => rule === key)

const transposes = (music: Music) =>
  Array.isArray(music.staves) &&
  music.staves.some(
    (staff) =>
      isRecord(staff) && typeof staff.transposition === 'number' && staff.transposition !== 0,
  )

function splitLayout(layout: Music): { readonly format: Music; readonly notation: Music } {
  const entries = Object.entries(layout)
  return {
    format: Object.fromEntries(entries.filter(([key]) => !isRule(key))),
    notation: Object.fromEntries(entries.filter(([key]) => isRule(key))),
  }
}

function layoutSplit(music: Music): Music {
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

export function layoutIntoNotationAndScore(saved: unknown): unknown {
  const split = withMusic(saved, layoutSplit)
  if (!isRecord(split) || !isRecord(split.newLayout)) return split
  return { ...split, newLayout: splitLayout(split.newLayout) }
}

export function historyLayoutIntoNotationAndScore(saved: unknown): unknown {
  if (!isRecord(saved) || !isRecord(saved.moments)) return saved
  return {
    ...saved,
    moments: Object.fromEntries(
      Object.entries(saved.moments).map(([key, list]) => [
        key,
        Array.isArray(list)
          ? list.map((moment: unknown) =>
              isRecord(moment) ? { ...moment, music: musicSplit(moment.music) } : moment,
            )
          : list,
      ]),
    ),
  }
}

export const PIECES_STEPS = {
  1: unchangedSave,
  2: unchangedSave,
  3: unchangedSave,
  4: leadSheetForHiddenPiano,
  5: unchangedSave,
  6: melodyBecomesStaff,
  7: commonTimeBecomesTimeSymbol,
  8: unchangedSave,
  9: unchangedSave,
  10: staffSizeInMillimetres,
  11: unchangedSave,
  12: personalSongsAddedLongAgo,
  13: unchangedSave,
  14: unchangedSave,
  15: unchangedSave,
  16: unchangedSave,
  17: unchangedSave,
  18: unchangedSave,
  19: unchangedSave,
  20: unchangedSave,
  21: unchangedSave,
  22: unchangedSave,
  23: unchangedSave,
  24: unchangedSave,
  25: unchangedSave,
  26: unchangedSave,
  27: ticksDoubled,
  28: layoutIntoNotationAndScore,
  29: unchangedSave,
  30: unchangedSave,
} as const

export const HISTORY_STEPS = { 1: layoutsDoubled, 2: historyLayoutIntoNotationAndScore } as const
