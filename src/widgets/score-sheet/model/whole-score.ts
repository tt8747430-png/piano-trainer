import type { Draft } from '@/features/score-editor'
import { notate, type Score } from '@/shared/lib/notation'
import { lineMusic, oneLine } from './line-music'

export function wholeScore(draft: Draft, lyrics = true): Score | null {
  const [line] = oneLine(draft)
  return line ? notate(lineMusic(draft, line, lyrics)) : null
}
