import { printedSymbol } from './chord-symbol'
import { keySymbol, type Key } from './key'
import type { Language } from './language'
import { noteName } from './note'
import { scaleNameAfterRoot } from './scale'

export const keyShown = (key: Key, locale: Language): string =>
  printedSymbol(
    key.mode ? `${noteName(key.tonic)} ${scaleNameAfterRoot(key.mode, locale)}` : keySymbol(key),
  )
