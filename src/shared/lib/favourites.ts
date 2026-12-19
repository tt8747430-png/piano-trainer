export interface Favourites<T> {
  readonly has: (id: T) => boolean
  readonly set: (ids: readonly T[], on: boolean) => readonly T[]
  readonly toggle: (id: T) => boolean
}

export function withFavourites<T>(
  favourites: readonly T[],
  ids: readonly T[],
  on: boolean,
  most = Infinity,
): T[] {
  const rest = favourites.filter((each) => !ids.includes(each))
  return on ? [...new Set(ids), ...rest].slice(0, most) : rest
}

export function favouritesIn<T>(
  read: () => readonly T[],
  write: (favourites: readonly T[]) => void,
  most = Infinity,
): Favourites<T> {
  const has = (id: T) => read().includes(id)
  const set = (ids: readonly T[], on: boolean) => {
    const changed = ids.filter((id) => has(id) !== on)
    write(withFavourites(read(), ids, on, most))
    return changed
  }
  return {
    has,
    set,
    toggle: (id) => {
      const on = !has(id)
      set([id], on)
      return on
    },
  }
}
