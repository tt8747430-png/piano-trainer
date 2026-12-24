import type { Editor } from '@tiptap/core'
import type { RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import type { Locale } from '@/shared/i18n'
import { Toolbar } from '@/shared/ui'
import { BlockTools } from './BlockTools'
import { InsertSheet } from './InsertSheet'
import { HistoryTools, MarkTools } from './MarkTools'

export function DocToolbar({
  editor,
  locale,
  frame,
}: {
  editor: Editor
  locale: Locale
  frame: RefObject<HTMLDivElement | null>
}) {
  const { t } = useTranslation('learn')
  return (
    <Toolbar label={t('edit.doc.toolbar')} className="flex items-center gap-0.5">
      <InsertSheet editor={editor} locale={locale} />
      <div className="flex min-w-0 items-center gap-0.5 overflow-x-auto overscroll-x-contain ps-1">
        <MarkTools editor={editor} />
        <BlockTools editor={editor} frame={frame} />
        <HistoryTools editor={editor} />
      </div>
    </Toolbar>
  )
}
