import type { Style } from '@/entities/pattern'
import { BAND_PARTS, type SongBand } from '@/entities/piece'

type Band = Pick<Style, 'hasBass' | 'hasDrums'>

export const partsOfStyle = (style: Band) =>
  BAND_PARTS.filter(
    (part) => part === 'piano' || (part === 'bass' ? style.hasBass : style.hasDrums),
  )

export interface StyleChoice {
  readonly style: string
  readonly pianoOn?: boolean
}

export const choiceOfStyle = (style: Band & Pick<Style, 'id'>, band: SongBand): StyleChoice => ({
  style: style.id,
  ...(partsOfStyle(style).some((part) => band[part].on) ? {} : { pianoOn: true }),
})

export const choiceBefore = ({ pianoOn }: StyleChoice, band: SongBand): StyleChoice => ({
  style: band.style,
  ...(pianoOn === undefined ? {} : { pianoOn: band.piano.on }),
})

export const bandOfChoice = (
  { style, pianoOn }: StyleChoice,
  { piano }: SongBand,
): Partial<SongBand> => ({
  style,
  ...(pianoOn === undefined ? {} : { piano: { ...piano, on: pianoOn } }),
})
