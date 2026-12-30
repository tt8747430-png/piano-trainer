import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useOnline } from '@/shared/lib'
import { FEEDBACK_MAX, useSendFeedback } from '@/shared/lib/error-reports'
import { Button, say, Field } from '@piano/ui'
import { SettingsScreen } from '@/widgets/settings-screen'
import { useFeedbackDraft } from '../model/feedback-draft'

export function FeedbackPage() {
  const { t } = useTranslation('settings')
  const sendFeedback = useSendFeedback()
  const online = useOnline()
  const [text, setText] = useFeedbackDraft()
  const [sending, setSending] = useState(false)
  const send = async () => {
    setSending(true)
    const { ok } = await sendFeedback(text.trim(), window.location.pathname)
    setSending(false)
    if (!ok) return say(t('report.failed'))
    setText('')
    say(t('report.sent'))
  }
  return (
    <SettingsScreen title={t('pages.feedback')}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (online && !sending && text.trim() !== '') void send()
        }}
      >
        <Field
          rows={7}
          label={t('report.label')}
          value={text}
          maxLength={FEEDBACK_MAX}
          readOnly={sending}
          placeholder={t('report.placeholder')}
          note={online ? t('report.footnote') : t('report.offline')}
          onChange={setText}
        />
        <Button
          type="submit"
          disabled={!online}
          waiting={sending}
          reason={online && text.trim() === '' ? t('report.empty') : undefined}
          size="large"
        >
          {t('report.send')}
        </Button>
      </form>
    </SettingsScreen>
  )
}
