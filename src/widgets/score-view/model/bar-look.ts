import { printedSymbol } from '@/shared/lib/music'

export const BAR = 'relative grid min-w-0 auto-rows-min border-l-2 border-foreground'

export const barWords = (symbols: readonly string[], notes: readonly string[]): string =>
  [symbols.map(printedSymbol).join(' '), ...notes].filter((said) => said !== '').join(' · ')
