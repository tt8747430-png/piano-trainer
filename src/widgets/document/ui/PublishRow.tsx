import { useTranslation } from 'react-i18next'
import type { ContentKind } from '@/shared/api/content'
import { RowButton } from '@/shared/ui'
import { useStanding } from '../model/use-standing'

export function PublishRow({
  kind,
  id,
  draft,
  onOpen,
}: {
  kind: ContentKind
  id: string
  draft: { readonly drafted: boolean; readonly opened: number }
  onOpen: () => void
}) {
  const { t } = useTranslation('editor')
  const { published, standing } = useStanding(kind, id, draft)
  return (
    <RowButton
      title={t('publishPage.open')}
      value={published === null ? undefined : t(`publishPage.standing.${standing}`)}
      opens
      onClick={onOpen}
    />
  )
}
