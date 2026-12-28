import { useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useCallback, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import type { DraftListing } from '@/shared/api/content-editing'
import { isLocalText, localText } from '@/shared/i18n'
import { useContentEditing } from '@/shared/lib/content-editing'
import { Badge, Group, Row } from '@piano/ui'
import { createVisitMemory, useLoaded } from '@/shared/lib'
import { LoadedState } from './LoadedState'
import { daySaid, useNow } from '@/shared/lib'

const VISITS = createVisitMemory<readonly DraftListing[]>()

function editorOf({ kind, id }: Pick<DraftListing, 'kind' | 'id'>): ReactElement {
  switch (kind) {
    case 'piece':
      return <Link to="/edit/$pieceId" params={{ pieceId: id }} />
    case 'course':
      return <Link to="/courses/$courseId/edit" params={{ courseId: id }} />
    case 'journey':
      return <Link to="/levels/$levelId" params={{ levelId: id }} search={{ edit: true }} />
    case 'catalog':
      return <Link to="/courses" search={{ edit: true }} />
    case 'progression':
      return <Link to="/practice/progressions/$progressionId/edit" params={{ progressionId: id }} />
    case 'lesson': {
      const [courseId, lessonId] = id.split('/')
      return courseId && lessonId ? (
        <Link to="/courses/$courseId/$lessonId/edit" params={{ courseId, lessonId }} />
      ) : (
        <Link to="/lessons/$lessonId/edit" params={{ lessonId: id }} />
      )
    }
  }
}

export function DraftsTab() {
  const { t } = useTranslation('admin')
  const locale = useLocale()
  const now = useNow()
  const editing = useContentEditing()
  const load = useCallback(() => editing.drafts(), [editing])
  const { loaded, reload } = useLoaded(load, { memory: VISITS, source: editing })
  const nameOf = (draft: DraftListing) => {
    const title = draft.title
    const name = isLocalText(title)
      ? localText(title, locale)
      : typeof title === 'string'
        ? title
        : ''
    return name.trim() || draft.id
  }
  return (
    <LoadedState loaded={loaded} reload={reload}>
      {(drafts) =>
        drafts.length === 0 ? (
          <p className="text-muted-foreground">{t('drafts.none')}</p>
        ) : (
          <Group>
            {drafts.map((draft) => (
              <Row
                key={`${draft.kind} ${draft.id}`}
                as="link"
                size="place"
                title={nameOf(draft)}
                detail={[
                  t('drafts.edited', { date: daySaid(draft.updatedAt, locale, now, false) }),
                  ...(draft.published ? [] : [t('drafts.unpublished')]),
                ].join(' · ')}
                lead={
                  <span className="flex min-w-20">
                    <Badge>{t(`drafts.kinds.${draft.kind}`)}</Badge>
                  </span>
                }
                render={editorOf(draft)}
              />
            ))}
          </Group>
        )
      }
    </LoadedState>
  )
}
