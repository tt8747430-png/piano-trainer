import type { Locale } from '@piano/ui/lib'
import type { Editor } from '@tiptap/core'
import type { RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { Toolbar } from '@piano/ui'
import { BlockTools } from './BlockTools'
import { InsertSheet } from './InsertSheet'
import { HistoryTools, MarkTools } from './MarkTools'

export function DocToolbar({
  editor,
  locale,
  frame,
  onSettings,
}: {
  editor: Editor
  locale: Locale
  frame: RefObject<HTMLDivElement | null>
  onSettings: () => void
}) {
  const { t } = useTranslation('learn')
  return (
    <Toolbar label={t('edit.doc.toolbar')} className="gap-0.5">
      <InsertSheet editor={editor} locale={locale} />
      <div className="flex min-w-0 items-center scroll-edges-x gap-0.5 overflow-x-auto overscroll-x-contain ps-1 [--edges-ground:var(--background)]">
        <MarkTools editor={editor} />
        <BlockTools editor={editor} frame={frame} onSettings={onSettings} />
        <HistoryTools editor={editor} />
      </div>
    </Toolbar>
  )
}
