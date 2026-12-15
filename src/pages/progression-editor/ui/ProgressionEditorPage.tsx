import { Link, useParams } from '@tanstack/react-router'
import { blankProgression, progressionById } from '@/entities/progression-library'
import { BackButton } from '@/shared/ui'
import { ProgressionEditor } from './ProgressionEditor'

export function ProgressionEditorPage() {
  const { progressionId } = useParams({
    from: '/shell/practice/progressions/$progressionId/edit',
  })
  return (
    <ProgressionEditor
      key={progressionId}
      progression={progressionById(progressionId) ?? blankProgression(progressionId, '')}
      back={<BackButton />}
      toProgressions={<Link to="/practice/progressions" />}
    />
  )
}
