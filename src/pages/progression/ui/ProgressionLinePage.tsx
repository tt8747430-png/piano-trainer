import { useSearch } from '@tanstack/react-router'
import { catalogProgressionOfLine } from '@/entities/progression-library'
import { useSetSearch } from '@/shared/lib'
import { keyFromParam, numeralsLine, parseNumerals } from '@piano/music'
import type { ProgressionsView } from '@/widgets/progression'
import { ProgressionScreen } from './ProgressionScreen'

export function ProgressionLinePage() {
  const view = useSearch({ from: '/shell/practice/progressions/line' })
  const set = useSetSearch<ProgressionsView>()
  const listed = catalogProgressionOfLine(view.p, keyFromParam(view.key).minor)
  const named = listed?.mode === view.mode ? listed : undefined
  return (
    <ProgressionScreen
      shown={{
        kind: 'line',
        title: numeralsLine(parseNumerals(view.p) ?? []),
        ...(named ? { named } : {}),
      }}
      view={view}
      onChange={(next) => set(next)}
    />
  )
}
