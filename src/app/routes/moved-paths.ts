import { defaultStringifySearch, redirect } from '@tanstack/react-router'
import { playlistPathMoved } from '@/entities/views'
import type { Raw } from './read-search'

interface MovedFrom {
  readonly location: { readonly pathname: string; readonly search: Raw }
}

export function toPlaylistPath({ location }: MovedFrom): never {
  throw redirect({
    href: `${playlistPathMoved(location.pathname)}${defaultStringifySearch(location.search)}`,
    replace: true,
  })
}
