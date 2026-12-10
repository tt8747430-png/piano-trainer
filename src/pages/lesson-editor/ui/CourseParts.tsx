import { use, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { i18n, localeReady, type Locale, type LocalText } from '@/shared/i18n'
import { AddRow, DocText, RowGroups, type AddGroup, type DocRow } from '@/widgets/content-editor'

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
  rows: readonly DocRow[]
  found: readonly AddGroup[]
  onPick: (id: string) => void
  onCreate: (name: string) => Promise<boolean>
  onOrder: (ids: readonly string[]) => void
  children: ReactNode
}) {
  const { t } = useTranslation('learn')
  use(localeReady(locale))
  const words = i18n.getFixedT(locale, 'learn')
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <DocText
          size="title"
          label={t('edit.kinds.title')}
          value={title}
          locale={locale}
          placeholder={words('edit.doc.courseTitle')}
          onChange={onTitle}
        />
        <DocText
          label={t('edit.kinds.summary')}
          value={summary}
          locale={locale}
          placeholder={summaryPlaceholder}
          onChange={onSummary}
        />
      </div>
      {children}
      <RowGroups
        groups={[
          {
            key: 'lessons',
            label: t('edit.course.lessonList'),
            head: <h2 className="font-sans text-xl font-bold">{t('edit.course.lessonList')}</h2>,
            empty: t('edit.course.noLessons'),
            rows,
            foot: (
              <AddRow
                label={t('edit.order.addLesson')}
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
