import { Dialog, Field } from '@piano/ui'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { caretLine, verseText, useEditorState, useScoreEditorContext } from '@/features/edit-score'

export function VerseDialog({ verse, onClose }: { verse: number; onClose: () => void }) {
  const { t } = useTranslation(['editor', 'common'])
  const { actions } = useScoreEditorContext()
  const written = useEditorState((state) =>
    verseText(state.draft, verse, caretLine(state.draft, state.layer, state.voice)),
  )
  const [text, setText] = useState(written)
  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
      title={t('lyrics.wholeVerse', { n: verse + 1 })}
      submit={{
        label: t('lyrics.save'),
        reason: text.trim() === written ? t('common:notYet.change') : undefined,
        onSubmit: () => {
          actions.dispatch({ type: 'verseText', verse, text })
          onClose()
        },
      }}
    >
      <p className="text-sm text-pretty text-muted-foreground">{t('lyrics.wholeVerseHint')}</p>
      <Field
        label={t('lyrics.wholeVerse', { n: verse + 1 })}
        labelHidden
        value={text}
        rows={6}
        className="*:max-h-[40dvh] *:overflow-y-auto"
        onChange={setText}
      />
    </Dialog>
  )
}
