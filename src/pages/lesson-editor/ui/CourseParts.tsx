import { Plus } from 'lucide-react'
import type { Locale, LocalText } from '@piano/ui/lib'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useFixedT } from '@/shared/i18n'
import {
  Row,
  AddItemDialog,
  ReorderableList,
  type AddGroup,
  type ReorderableRow,
  Field,
} from '@piano/ui'

export function CourseParts({
  locale,
  title,
  summary,
  onTitle,
  onSummary,
  summaryPlaceholder,
  rows,
  found,
  onPick,
  onCreate,
  onOrder,
  children,
}: {
  locale: Locale
  title: LocalText
  summary: LocalText
  onTitle: (title: LocalText) => void
  onSummary: (summary: LocalText) => void
  summaryPlaceholder: string
  rows: readonly ReorderableRow[]
  found: readonly AddGroup[]
  onPick: (id: string) => void
  onCreate: (name: string) => Promise<boolean>
  onOrder: (ids: readonly string[]) => void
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
          onChange={(typed) => onTitle({ ...title, [locale]: typed })}
        />
        <Field
          bare="text"
          label={t('edit.kinds.summary')}
          placeholder={summaryPlaceholder}
          lang={locale}
          value={summary[locale]}
          onChange={(typed) => onSummary({ ...summary, [locale]: typed })}
        />
      </div>
      {children}
      <ReorderableList
        groups={[
          {
            key: 'lessons',
            label: t('edit.course.lessonList'),
            title: t('edit.course.lessonList'),
            empty: t('edit.course.noLessons'),
            rows,
            foot: (
              <AddItemDialog
                button={<Row tone="link" icon={Plus} title={t('edit.order.addLesson')} />}
                title={t('edit.order.newLesson')}
                createLabel={t('edit.order.createLesson')}
                failed={t('edit.order.addFailed')}
                found={found}
                onPick={onPick}
                onCreate={onCreate}
              />
            ),
          },
        ]}
        onChange={([group]) => onOrder(group?.rows ?? [])}
      />
    </div>
  )
}
