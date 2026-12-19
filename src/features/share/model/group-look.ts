import { isCoverPicture, type CoverPicture } from '@/entities/library'
import type { Paint } from '@/shared/ui'

const PAINTS: readonly Paint[] = ['sand', 'sky', 'grass', 'yellow', 'lilac']

export function lookOf(saved: { readonly picture: string; readonly paint: string }): {
  readonly picture: CoverPicture | null
  readonly paint: Paint
} {
  return {
    picture: isCoverPicture(saved.picture) ? saved.picture : null,
    paint: PAINTS.find((paint) => paint === saved.paint) ?? 'lilac',
  }
}
