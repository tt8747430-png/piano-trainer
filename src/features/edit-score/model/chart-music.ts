import { writeDraft, type Draft, type PieceMusic } from '@/entities/piece'

export function withoutHands(draft: Draft): PieceMusic {
  const { hands: _hands, handSpans: _spans, lyrics, words, ...music } = writeDraft(draft)
  const onStaves = words?.filter(({ on }) => on !== 'rh' && on !== 'lh') ?? []
  return {
    ...music,
    ...(lyrics && draft.lyricsOn !== 'rh' ? { lyrics } : {}),
    ...(onStaves.length > 0 ? { words: onStaves } : {}),
  }
}
