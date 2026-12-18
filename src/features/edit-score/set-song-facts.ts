import {
  withSongCredit,
  withSongFacts,
  type PersonalSongId,
  type PiecesStore,
  type SongCredit,
  type SongFacts,
} from '@/entities/piece'
import type { Locale } from '@/shared/i18n'

export function setSongFacts(
  store: PiecesStore,
  id: PersonalSongId,
  facts: SongFacts,
  locale: Locale,
): void {
  store.setState((state) => ({
    songs: state.songs.map((song) =>
      song.id === id ? withSongFacts(song, facts, locale, true) : song,
    ),
  }))
}

export function setSongCredit(
  store: PiecesStore,
  id: PersonalSongId,
  field: SongCredit,
  text: string,
): void {
  store.setState((state) => ({
    songs: state.songs.map((song) => (song.id === id ? withSongCredit(song, field, text) : song)),
  }))
}
