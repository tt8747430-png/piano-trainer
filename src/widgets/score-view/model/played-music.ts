import type { Performance } from '@/shared/lib/arrangement'
import type { TimedMusic } from '@/shared/lib/notation'

export function playedMusic(
  performance: Performance,
  { lyrics = true, piano = true }: { readonly lyrics?: boolean; readonly piano?: boolean } = {},
): TimedMusic {
  if (lyrics && piano) return performance
  return {
    ...performance,
    ...(piano ? {} : { piano: false }),
    notes: lyrics
      ? performance.notes
      : performance.notes.map(({ lyrics: _sung, ...silent }) => silent),
  }
}
