export interface SongsFilter {
  readonly q: string
}

export interface AllSongsSearch extends SongsFilter {
  readonly favourites: boolean
}

export interface PlaylistSearch extends SongsFilter {
  readonly edit: boolean
}
