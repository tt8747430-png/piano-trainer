import type { Style } from '@/entities/pattern'
import { BAND_PARTS, type SongBand } from '@/entities/piece'

type Band = Pick<Style, 'hasBass' | 'hasDrums'>

export const partsOfStyle = (style: Band) =>
  BAND_PARTS.filter(
    (part) => part === 'piano' || (part === 'bass' ? style.hasBass : style.hasDrums),
  )

export const heardIn = (style: Band, band: SongBand): Partial<SongBand> =>
  partsOfStyle(style).some((part) => band[part].on) ? {} : { piano: { ...band.piano, on: true } }
