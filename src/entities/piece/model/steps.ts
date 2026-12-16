import { isRecord, unchangedSave } from '@/shared/lib'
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

export function ownSongsAddedLongAgo(saved: unknown): unknown {
  if (!isRecord(saved) || !Array.isArray(saved.songs)) return saved
  return {
    ...saved,
    songs: saved.songs.map((song: unknown) =>
      isRecord(song) && song.added === undefined ? { ...song, added: ADDED_BEFORE_KEPT } : song,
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
  12: ownSongsAddedLongAgo,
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
} as const

export const HISTORY_STEPS = { 1: layoutsDoubled } as const
