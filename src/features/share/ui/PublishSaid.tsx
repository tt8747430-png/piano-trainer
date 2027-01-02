import { useTranslation } from 'react-i18next'
import type { PublishSaid as Said } from '../model/use-publish'

const WORDS = {
  published: 'public.published',
  updated: 'public.updated',
  hidden: 'public.updatedHidden',
  unpublished: 'public.unpublished',
  offline: 'public.publishOffline',
  limit: 'public.publishLimit',
  failed: 'public.publishFailed',
} as const

export function PublishSaid({ said }: { said: Said }) {
  const { t } = useTranslation('songs')
  return (
    <p aria-live="polite" className="text-sm text-muted-foreground empty:hidden">
      {said ? t(WORDS[said]) : ''}
    </p>
  )
}
