import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { StatusMessage, Button } from '@piano/ui'

const WAYS = {
  songs: { to: '/songs', label: 'notFound.toSongs' },
  learn: { to: '/', label: 'notFound.toLearn' },
  practice: { to: '/practice', label: 'notFound.toPractice' },
  profile: { to: '/profile', label: 'notFound.toProfile' },
  settings: { to: '/settings', label: 'notFound.toSettings' },
  scales: { to: '/practice/scales', label: 'notFound.toScales' },
  accompaniment: { to: '/practice/accompaniment', label: 'notFound.toAccompaniment' },
  exercises: { to: '/practice/exercises', label: 'notFound.toExercises' },
  progressions: { to: '/practice/progressions', label: 'notFound.toProgressions' },
} as const
export type NotFoundWay = keyof typeof WAYS

export function NotFoundPage({ way }: { way: NotFoundWay }) {
  const { t } = useTranslation('common')
  const { to, label } = WAYS[way]
  return (
    <StatusMessage
      look="screen"
      kind="missing"
      action={
        <Button tone="outline" render={<Link to={to} />} size="large">
          {t(label)}
        </Button>
      }
    />
  )
}
