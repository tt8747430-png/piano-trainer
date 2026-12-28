import { TextField } from '@piano/ui'
import { useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { caretLine, verseText, useEditorState, useScoreEditorContext } from '@/features/edit-score'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@piano/ui/primitives/alert-dialog'

export function VerseDialog({ verse, onClose }: { verse: number; onClose: () => void }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const written = useEditorState((state) =>
    verseText(state.draft, verse, caretLine(state.draft, state.layer, state.voice)),
  )
  const [text, setText] = useState(written)
  const field = useRef<HTMLElement | null>(null)
  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <AlertDialogContent initialFocus={() => field.current ?? true}>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('lyrics.wholeVerse', { n: verse + 1 })}</AlertDialogTitle>
          <AlertDialogDescription>{t('lyrics.wholeVerseHint')}</AlertDialogDescription>
        </AlertDialogHeader>
        <TextField
          ref={(node) => {
            field.current = node
          }}
          label={t('lyrics.wholeVerse', { n: verse + 1 })}
          labelHidden
          value={text}
          rows={6}
          className="*:max-h-[40dvh] *:overflow-y-auto"
          onChange={setText}
        />
        <AlertDialogFooter>
          <AlertDialogCancel>{t('lyrics.cancel')}</AlertDialogCancel>
          <AlertDialogAction
            disabled={text.trim() === written}
            onClick={() => {
              actions.dispatch({ type: 'verseText', verse, text })
              onClose()
            }}
          >
            {t('lyrics.save')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
