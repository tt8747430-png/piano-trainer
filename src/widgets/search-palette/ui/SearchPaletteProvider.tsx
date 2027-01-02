import { Suspense, useMemo, useState, type ReactNode } from 'react'
import { SearchPaletteContext, type SearchPaletteControl } from '@/shared/lib'
import { loadedPart } from '@piano/ui/lib'

const LoadedPalette = loadedPart(() =>
  import('./ready-palette').then((module) => module.readyPalette()),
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
          <LoadedPalette
            key={shown.n}
            props={{ initial: shown.query, onClose: () => setShown(null) }}
          />
        </Suspense>
      ) : null}
    </SearchPaletteContext>
  )
}
