import { savedMusic } from './flows'
import type { PieceMusic } from './music'

const OPENING_LENGTH = 600

export function openingOf(music: PieceMusic): {
  readonly opening?: string
  readonly openingHand?: string
} {
  const first = savedMusic(music).flows[0]?.music
  const opening = first?.lines[0]
  const staff = first?.staves?.[0]
  const marked = staff?.clef && !staff.notes.startsWith('clef:')
  const hand = first?.hands?.rh ?? (marked ? `clef:${staff.clef} ${staff.notes}` : staff?.notes)
  return {
    ...(opening ? { opening } : {}),
    ...(hand ? { openingHand: hand.slice(0, OPENING_LENGTH) } : {}),
  }
}
