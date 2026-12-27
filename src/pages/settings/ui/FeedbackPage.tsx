import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { useOnline } from '@/shared/lib'
import { useSendFeedback } from '@/shared/lib/error-reports'
import { say } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { Textarea } from '@/shared/ui/primitives/textarea'
import { SettingsScreen } from '@/widgets/settings-screen'
import { useFeedbackDraft } from '../model/feedback-draft'

const REPORT_MAX = 2000

export function FeedbackPage() {
  const { t } = useTranslation('settings')
  const sendFeedback = useSendFeedback()
  const online = useOnline()
  const [text, setText] = useFeedbackDraft()
  const id = useId()
  const hint = useId()
  const send = () => {
    sendFeedback(text.trim(), window.location.pathname)
    setText('')
    say(t('report.sent'))
  }
  return (
    <SettingsScreen title={t('pages.feedback')}>
      <form
        className="flex flex-col gap-1.5"
        onSubmit={(event) => {
          event.preventDefault()
          if (online && text.trim() !== '') send()
        }}
      >
        <label htmlFor={id} className="caps mx-4">
          {t('report.label')}
        </label>
        <Textarea
          id={id}
          value={text}
          maxLength={REPORT_MAX}
          rows={7}
          placeholder={t('report.placeholder')}
          aria-describedby={hint}
          onChange={(event) => setText(event.target.value)}
          className="min-h-46 resize-none rounded-control border-border bg-card p-3 dark:bg-card text-base/[1.45] md:text-base/[1.45]"
        />
        <p id={hint} className="mx-4 text-footnote text-pretty text-muted-foreground">
          {online ? t('report.footnote') : t('report.offline')}
        </p>
        <Button
          type="submit"
          size="lg"
          className="mt-2.5 disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
          disabled={!online || text.trim() === ''}
        >
          {t('report.send')}
        </Button>
      </form>
    </SettingsScreen>
  )
}
