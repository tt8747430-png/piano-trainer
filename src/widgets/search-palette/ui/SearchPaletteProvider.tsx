import { lazy, Suspense, useMemo, useState, type ReactNode } from 'react'
import { SearchPaletteContext, type SearchPaletteControl } from '../model/palette-context'

const SearchPalette = lazy(() =>
  import('./SearchPalette').then(({ SearchPalette: palette }) => ({ default: palette })),
)

export function SearchPaletteProvider({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<{ readonly query: string; readonly n: number } | null>(null)
  const control = useMemo<SearchPaletteControl>(
    () => ({ open: (query = '') => setShown((was) => ({ query, n: (was?.n ?? 0) + 1 })) }),
    [],
  )
  return (
    <SearchPaletteContext value={control}>
      {children}
      {shown ? (
        <Suspense fallback={null}>
          <SearchPalette key={shown.n} initial={shown.query} onClose={() => setShown(null)} />
        </Suspense>
      ) : null}
    </SearchPaletteContext>
  )
}
