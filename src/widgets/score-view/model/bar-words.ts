import { printedSymbol } from '@piano/music'

export const barWords = (symbols: readonly string[], notes: readonly string[]): string =>
  [symbols.map(printedSymbol).join(' '), ...notes].filter((said) => said !== '').join(' · ')
