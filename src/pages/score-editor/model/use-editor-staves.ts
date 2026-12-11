import { useSearch } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useMemo, useRef } from 'react'
import { readStaves, stavesParam, trackOf, withTrack, type PlayerStaves } from '@/features/practice'
import { useSetSearch } from '@/shared/lib'
import { isSingleStaff, singleStaff } from '@/shared/lib/notation'
import { useEditorState } from './editor-context'
import type { EditSearch } from './edit-search'

export function useEditorStaves(): readonly [PlayerStaves, (next: PlayerStaves) => void] {
  const { staves }: Partial<EditSearch> = useSearch({ strict: false })
  const setSearch = useSetSearch<EditSearch>()
  const read = useMemo(() => readStaves(staves), [staves])
  return [read, (next) => setSearch({ staves: stavesParam(next) })] as const
}

function followedStaves(
  staves: PlayerStaves,
  from: readonly object[],
  to: readonly object[],
): PlayerStaves {
  const others: PlayerStaves = Object.fromEntries(
    Object.entries(staves).filter(([id]) => !isSingleStaff(id)),
  )
  return to.reduce<PlayerStaves>((next, staff, place) => {
    const found = from.indexOf(staff)
    const was = found < 0 && from.length === to.length ? place : found
    return was < 0 ? next : withTrack(next, singleStaff(place), trackOf(staves, singleStaff(was)))
  }, others)
}

export function useStavesFollowDraft(): void {
  const placed = useEditorState((state) => state.draft.staves)
  const [staves, setStaves] = useEditorStaves()
  const before = useRef(placed)
  const follow = useEffectEvent((from: readonly object[]) => {
    const next = followedStaves(staves, from, placed)
    if (stavesParam(next) !== stavesParam(staves)) setStaves(next)
  })
  useEffect(() => {
    const from = before.current
    before.current = placed
    if (from !== placed) follow(from)
  }, [placed])
}
