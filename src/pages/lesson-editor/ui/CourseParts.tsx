import { Plus } from 'lucide-react'
import type { Locale, LocalText } from '@piano/ui/lib'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useFixedT } from '@/shared/i18n'
import {
  Row,
  AddItemDialog,
  ReorderableList,
  type Findable,
  type ReorderableRow,
  type WatchChanges,
  Field,
  Group,
} from '@piano/ui'

export function CourseParts({
  locale,
  title,
  summary,
  onTitle,
  onSummary,
  summaryPlaceholder,
  longest,
  rows,
  found,
  onAddLesson,
  onOrder,
  undoUntil,
  children,
}: {
  locale: Locale
  title: LocalText
  summary: LocalText
  onTitle: (title: LocalText) => void
  onSummary: (summary: LocalText) => void
  summaryPlaceholder: string
  longest?: { readonly title: number; readonly summary: number }
  rows: readonly ReorderableRow[]
  found: Findable
  onAddLesson: (name: string) => Promise<boolean>
  onOrder: (ids: readonly string[]) => void
  undoUntil?: WatchChanges
  children: ReactNode
}) {
  const { t } = useTranslation('learn')
  const words = useFixedT(locale, 'learn')
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Field
          bare="title"
          label={t('edit.kinds.title')}
          placeholder={words('edit.doc.courseTitle')}
          lang={locale}
          value={title[locale]}
          maxLength={longest?.title}
          onChange={(typed) => onTitle({ ...title, [locale]: typed })}
        />
        <Field
          bare="text"
          label={t('edit.kinds.summary')}
          placeholder={summaryPlaceholder}
          lang={locale}
          value={summary[locale]}
          maxLength={longest?.summary}
          onChange={(typed) => onSummary({ ...summary, [locale]: typed })}
        />
      </div>
      {children}
      <Group level="section" surface="bare" title={t('edit.course.lessonList')}>
        <ReorderableList
          groups={[
            {
              key: 'lessons',
              label: t('edit.course.lessonList'),
              empty: t('edit.course.noLessons'),
              rows,
              foot: (
                <AddItemDialog
                  button={<Row tone="link" icon={Plus} title={t('edit.order.addLesson')} />}
                  title={t('edit.order.newLesson')}
                  createLabel={t('edit.order.create')}
                  found={found}
                  save={async (name) =>
                    (await onAddLesson(name)) ? null : t('edit.order.addFailed')
                  }
                />
              ),
            },
          ]}
          onChange={([group]) => onOrder(group?.rows ?? [])}
          undoUntil={undoUntil}
        />
      </Group>
    </div>
  )
}
