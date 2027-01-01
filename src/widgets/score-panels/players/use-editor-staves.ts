import { useSearch } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useMemo, useRef } from 'react'
import { readStaves, stavesParam, type PlayerStaves } from '@/features/playback'
import { useSetSearch } from '@/shared/lib'
import { useEditorState, type EditSearch } from '@/features/edit-score'
import { followedStaves } from './followed-staves'

export function useEditorStaves(): readonly [PlayerStaves, (next: PlayerStaves) => void] {
  const { staves }: Partial<EditSearch> = useSearch({ strict: false })
  const setSearch = useSetSearch<EditSearch>()
  const read = useMemo(() => readStaves(staves), [staves])
  return [read, (next) => setSearch({ staves: stavesParam(next) })] as const
}

export function useStavesFollowDraft(): void {
  const placed = useEditorState((state) => state.draft.staves)
  const [staves, setStaves] = useEditorStaves()
  const before = useRef(placed)
  const follow = useEffectEvent((from: typeof placed) => {
    const next = followedStaves(staves, from, placed)
    if (stavesParam(next) !== stavesParam(staves)) setStaves(next)
  })
  useEffect(() => {
    const from = before.current
    before.current = placed
    if (from !== placed) follow(from)
  }, [placed])
}
