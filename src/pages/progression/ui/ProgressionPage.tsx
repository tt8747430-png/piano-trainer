import { notFound, useParams, useSearch } from '@tanstack/react-router'
import {
  useProgression,
  useProgressionEditing,
  type Progression,
} from '@/entities/progression-library'
import { useMarkPracticeUsed } from '@/features/manage-items'
import { useSetSearch } from '@/shared/lib'
import { keyFromParam } from '@/shared/lib/music'
import { progressionSearch, progressionView, type ProgressionSearch } from '@/widgets/explorer'
import { ProgressionScreen } from './ProgressionScreen'

export function ProgressionPage() {
  const { progressionId } = useParams({ from: '/shell/practice/progressions/$progressionId' })
  const progression = useProgression(progressionId)
  if (!progression) throw notFound()
  return <Shown progression={progression} />
}

function Shown({ progression }: { progression: Progression }) {
  useMarkPracticeUsed('progressions', progression.id)
  const search = useSearch({ from: '/shell/practice/progressions/$progressionId' })
  const set = useSetSearch<ProgressionSearch>()
  const editing = useProgressionEditing(progression.id)
  const view = progressionView(search, progression)
  return (
    <ProgressionScreen
      shown={{ kind: 'progression', progression }}
      view={view}
      onChange={(next) => {
        const minor = keyFromParam(next.key).minor
        if (
          editing &&
          (next.p !== view.p || next.mode !== view.mode || minor !== keyFromParam(view.key).minor)
        ) {
          editing.save(progression.id, {
            name: progression.name,
            line: next.p,
            minor,
            ...(next.mode ? { mode: next.mode } : {}),
          })
        }
        set(progressionSearch(next))
      }}
    />
  )
}
