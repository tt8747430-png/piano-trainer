import { type CoverPicture, isCoverPicture } from '@piano/ui/music'
import { type Paint } from '@piano/ui'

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
