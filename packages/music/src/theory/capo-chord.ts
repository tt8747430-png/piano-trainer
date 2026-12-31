export const CAPO_PLACES = ['above', 'below', 'only'] as const
export type CapoPlace = (typeof CAPO_PLACES)[number]

export interface CapoChord {
  readonly symbol: string
  readonly place: CapoPlace
}

export interface ChordLine {
  readonly symbol: string
  readonly capo: boolean
}

export function chordLines({
  symbol,
  capo,
}: {
  readonly symbol: string
  readonly capo?: CapoChord
}): { readonly lower: ChordLine; readonly upper?: ChordLine } {
  const sounding = { symbol, capo: false }
  if (!capo) return { lower: sounding }
  const played = { symbol: capo.symbol, capo: true }
  if (capo.place === 'only') return { lower: played }
  return capo.place === 'above'
    ? { lower: sounding, upper: played }
    : { lower: played, upper: sounding }
}
