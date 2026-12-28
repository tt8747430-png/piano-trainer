import { useEffect, useEffectEvent } from 'react'
import {
  harmonyOfVersion,
  harmonyVersionId,
  isBuiltInVersion,
  type Piece,
  type PracticeChoice,
} from '@/entities/piece'
import { useSongVersions, type OpenedVersion } from '@/widgets/player-setup'
import type { PlayerSearch } from './player-search'
import { AS_WRITTEN, versionParams, versionSearch } from './song-version-search'

export function useOpenedVersion(
  piece: Piece,
  search: PlayerSearch,
  setSearch: (patch: Partial<PlayerSearch>) => void,
  choice: PracticeChoice,
) {
  const versions = useSongVersions(piece)
  const isKept = (id: string) => versions.list.some((saved) => saved.id === id)
  const id =
    search.ver && isKept(search.ver)
      ? search.ver
      : choice.harmony
        ? harmonyVersionId(choice.harmony)
        : choice.version
  const open = (opened: OpenedVersion) =>
    setSearch(
      opened.saved
        ? { ...AS_WRITTEN, ...versionSearch(opened.saved.params), ver: opened.id }
        : opened.harmony !== null
          ? { ...AS_WRITTEN, harmony: opened.harmony, ver: undefined }
          : { ...AS_WRITTEN, version: opened.id, ver: undefined },
    )
  const openDefault = useEffectEvent(() => {
    if (Object.keys(versionParams(search)).length > 0) return
    const saved = versions.list.find((each) => each.id === (search.ver ?? versions.opens))
    if (search.ver !== undefined && Object.keys(saved?.params ?? {}).length === 0) return
    const harmony = harmonyOfVersion(versions.opens)
    if (saved) open({ id: saved.id, saved, harmony: null })
    else if (harmony) open({ id: versions.opens, saved: null, harmony })
    else if (isBuiltInVersion(versions.opens) && versions.opens !== 'original')
      open({ id: versions.opens, saved: null, harmony: null })
  })
  useEffect(() => openDefault(), [])
  return {
    id,
    name: versions.nameOf(id),
    kept: isKept(id),
    changedBars: versions.changedIn(id),
    open,
  }
}
