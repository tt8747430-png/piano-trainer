export interface TreePlaylist<Id extends string = string> {
  readonly id: Id
  readonly parent: Id | null
}

export const childPlaylists = <F extends TreePlaylist>(
  playlists: readonly F[],
  parent: F['id'] | null,
): F[] => playlists.filter((playlist) => playlist.parent === parent)

export function subtreeIds<Id extends string>(
  playlists: readonly TreePlaylist<Id>[],
  root: Id,
): Id[] {
  const ids: Id[] = []
  const seen = new Set<Id>()
  const walk = (id: Id) => {
    if (seen.has(id)) return
    seen.add(id)
    ids.push(id)
    for (const child of childPlaylists(playlists, id)) walk(child.id)
  }
  walk(root)
  return ids
}

export function playlistPath<F extends TreePlaylist>(playlists: readonly F[], id: F['id']): F[] {
  const byId = new Map(playlists.map((playlist) => [playlist.id, playlist]))
  const path: F[] = []
  const seen = new Set<string>()
  for (
    let at = byId.get(id);
    at && !seen.has(at.id);
    at = at.parent ? byId.get(at.parent) : undefined
  ) {
    seen.add(at.id)
    path.unshift(at)
  }
  return path
}

export const canMovePlaylist = <Id extends string>(
  playlists: readonly TreePlaylist<Id>[],
  id: Id,
  to: Id | null,
): boolean => to === null || !subtreeIds(playlists, id).includes(to)

export function withoutDescendants<Id extends string>(
  playlists: readonly TreePlaylist<Id>[],
  ids: readonly Id[],
): Id[] {
  const chosen = new Set(ids)
  return ids.filter((id) =>
    playlistPath(playlists, id)
      .slice(0, -1)
      .every((above) => !chosen.has(above.id)),
  )
}

export function reachablePlaylists<F extends TreePlaylist>(playlists: readonly F[]): F[] {
  const byId = new Map(playlists.map((playlist) => [playlist.id, playlist]))
  const onLoop = (playlist: F): boolean => {
    const seen = new Set<string>()
    for (let up = playlist.parent; up !== null; up = byId.get(up)?.parent ?? null) {
      if (up === playlist.id) return true
      if (seen.has(up)) return false
      seen.add(up)
    }
    return false
  }
  return playlists.map((playlist) =>
    playlist.parent !== null && (!byId.has(playlist.parent) || onLoop(playlist))
      ? { ...playlist, parent: null }
      : playlist,
  )
}
