import { usePatternsRepository } from '@/entities/pattern'
import { useEffect, useMemo } from 'react'
import { useProgressStoreApi } from '@/entities/progress'
import { arrangeWalk, WALK, type WalkChoice } from '@/features/playback'
import { recordKeyPractised, usePracticeClock } from '@/features/progress'
import { keyParam, noteFromParam, scaleKey } from '@/shared/lib/music'
import { usePracticePlayer } from '@/widgets/player'
import { walkChoice, walkPatch, type WalkChange, type WalkSearch } from './walk-search'
import type { PlayerOf } from './player-of'
import { shownHand } from './run-music'

export function useWalkPlayer(
  search: WalkSearch,
  setSearch: (patch: Partial<WalkSearch>) => void,
): PlayerOf<WalkChoice, WalkChange> {
  const patterns = usePatternsRepository()
  const { root, kind, pattern, rh, lh, inversion, nearest, chordSize } = search
  const choice = useMemo(
    () => walkChoice({ root, kind, pattern, rh, lh, inversion, nearest, chordSize }, patterns),
    [root, kind, pattern, rh, lh, inversion, nearest, chordSize, patterns],
  )
  const performance = useMemo(() => arrangeWalk(choice, patterns), [choice, patterns])
  const player = usePracticePlayer(
    performance,
    shownHand(performance, search),
    setSearch,
    WALK.tempo,
  )
  const progress = useProgressStoreApi()
  const { playing } = player.practice.state
  usePracticeClock(playing)
  useEffect(() => {
    if (playing)
      recordKeyPractised(progress, keyParam(scaleKey(noteFromParam(root), kind)), new Date())
  }, [playing, progress, root, kind])
  return { choice, performance, player, changeSetup: (change) => setSearch(walkPatch(change)) }
}
