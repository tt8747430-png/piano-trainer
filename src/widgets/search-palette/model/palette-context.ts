import { createContext, use } from 'react'

export interface SearchPaletteControl {
  readonly open: (query?: string) => void
}

export const SearchPaletteContext = createContext<SearchPaletteControl>({ open: () => undefined })

export const useSearchPalette = (): SearchPaletteControl => use(SearchPaletteContext)
