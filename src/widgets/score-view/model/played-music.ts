import type { Performance } from '@piano/music/arrangement'
import type { TimedMusic } from '@piano/music/notation'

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
