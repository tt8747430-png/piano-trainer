import { useTranslation } from 'react-i18next'
import { useMemo } from 'react'
import { secondsAt } from '@/shared/lib/schedule'
import { arrangeDraft } from '../model/arrange-draft'
import { clockTime } from '../model/clock-time'
import { useEditorState } from '../model/editor-context'

const SECOND = 1000

export function CaretClock() {
  const { t } = useTranslation('editor')
  const draft = useEditorState((state) => state.draft)
  const caret = useEditorState((state) => state.caret)
  const performance = useMemo(() => arrangeDraft(draft), [draft])
  const ms = Math.round(secondsAt(performance, caret, draft.tempo) * SECOND)
  const time = clockTime(ms)
  return (
    <span
      aria-label={t('status.time', { time })}
      className="shrink-0 text-sm text-muted-foreground tabular-nums"
    >
      {time}
    </span>
  )
}
