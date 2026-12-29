import { useLocale } from '@piano/ui/lib'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { DraftListing } from '@/shared/api/content-editing'
import { useContentEditing } from '@/shared/lib/content-editing'
import { Group, Row, StatusMessage } from '@piano/ui'
import { createVisitMemory, daySaid, useLoaded, useNow } from '@/shared/lib'
import { useContentWords } from '../model/use-content-words'
import { editorLink } from './editor-link'
import { ADMIN_PICTURES } from '@/widgets/settings-screen'
import { LoadedState } from './LoadedState'

const VISITS = createVisitMemory<readonly DraftListing[]>()

export function DraftsTab() {
  const { t } = useTranslation('admin')
  const locale = useLocale()
  const now = useNow()
  const editing = useContentEditing()
  const load = useCallback(() => editing.drafts(), [editing])
  const { loaded, reload } = useLoaded(load, { memory: VISITS, source: editing })
  const wordsOf = useContentWords()
  return (
    <LoadedState loaded={loaded} reload={reload}>
      {(drafts) =>
        drafts.length === 0 ? (
          <StatusMessage
            icon={ADMIN_PICTURES.drafts.icon}
            title={t('drafts.none')}
            description={t('drafts.noneLine')}
          />
        ) : (
          <Group>
            {drafts.map((draft) => (
              <Row
                key={`${draft.kind} ${draft.id}`}
                as="link"
                size="place"
                {...wordsOf(
                  draft,
                  t('drafts.edited', { date: daySaid(draft.updatedAt, locale, now, false) }),
                  ...(draft.published ? [] : [t('drafts.unpublished')]),
                )}
                render={editorLink(draft)}
              />
            ))}
          </Group>
        )
      }
    </LoadedState>
  )
}
