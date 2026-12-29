import { symbolParts } from '@piano/music'

export function symbolLetters(symbol: string): { readonly line: number; readonly raised: number } {
  const { root, letters, raised, bass } = symbolParts(symbol)
  return { line: root.length + letters.length + bass.length, raised: raised.length }
}

export const raisedParts = (raised: string): string[] => raised.split(/(?=sus|add|[♯♭]|\()/u)
