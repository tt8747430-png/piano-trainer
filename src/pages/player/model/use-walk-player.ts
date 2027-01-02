import { usePatternsRepository } from '@/entities/pattern'
import { useEffect, useMemo } from 'react'
import { useProgressStoreApi } from '@/entities/progress'
import { arrangeWalk, WALK, type WalkChoice } from '@/features/playback'
import { recordKeyPractised } from '@/features/progress'
import { keyParam, noteFromParam, scaleKey } from '@piano/music'
import { walkChoice, walkPatch, type WalkChange, type WalkSearch } from './walk-search'
import type { PlayerOf } from './player-of'
import { shownHand } from './run-music'
import { useTimedPlayer } from './use-timed-player'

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
  const { player } = useTimedPlayer(
    performance,
    shownHand(performance, search),
    setSearch,
    WALK.tempo,
  )
  const progress = useProgressStoreApi()
  const { playing } = player.practice.state
  useEffect(() => {
    if (playing)
      recordKeyPractised(progress, keyParam(scaleKey(noteFromParam(root), kind)), new Date())
  }, [playing, progress, root, kind])
  return { choice, performance, player, changeSetup: (change) => setSearch(walkPatch(change)) }
}
