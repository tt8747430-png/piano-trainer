export interface SongsFilter {
  readonly q: string
}

export interface AllSongsSearch extends SongsFilter {
  readonly favourites: boolean
}

export interface FolderSearch extends SongsFilter {
  readonly edit: boolean
}
