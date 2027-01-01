const DAY_MS = 86_400_000
const RESTED_DAYS = 14
const OFFERED = 3

interface RestedSong {
  readonly id: string
  readonly last: string
}

export function restedSongs(
  songs: readonly string[],
  plays: Readonly<Partial<Record<string, { readonly last: string }>>>,
  learned: (id: string) => boolean,
  now: number,
): readonly RestedSong[] {
  return songs
    .flatMap((id) => {
      const play = plays[id]
      return play && learned(id) && now - Date.parse(play.last) >= RESTED_DAYS * DAY_MS
        ? [{ id, last: play.last }]
        : []
    })
    .sort((a, b) => Date.parse(b.last) - Date.parse(a.last))
    .slice(0, OFFERED)
}
