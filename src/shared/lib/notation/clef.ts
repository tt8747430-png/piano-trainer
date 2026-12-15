import type { Clef } from '@/shared/lib/music'

export function withClef<T extends { readonly staves?: readonly { readonly clef: Clef }[] }>(
  music: T,
  place: number,
  clef: Clef,
): T {
  const staves = music.staves
  if (!staves?.[place] || staves[place].clef === clef) return music
  return {
    ...music,
    staves: staves.map((staff, at) => (at === place ? { ...staff, clef } : staff)),
  }
}
