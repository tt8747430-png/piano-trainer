import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { caretLine, verseText } from '@/features/edit-score'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui/primitives/alert-dialog'
import { Button } from '@/shared/ui/primitives/button'
import { Textarea } from '@/shared/ui/primitives/textarea'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'

export function VerseDialog({ verse, onClose }: { verse: number; onClose: () => void }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const written = useEditorState((state) =>
    verseText(state.draft, verse, caretLine(state.draft, state.layer, state.voice)),
  )
  const [text, setText] = useState(written)
  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('lyrics.wholeVerse', { n: verse + 1 })}</AlertDialogTitle>
          <AlertDialogDescription>{t('lyrics.wholeVerseHint')}</AlertDialogDescription>
        </AlertDialogHeader>
        <Textarea
          aria-label={t('lyrics.wholeVerse', { n: verse + 1 })}
          value={text}
          rows={6}
          className="max-h-[40dvh] overflow-y-auto"
          onChange={(event) => setText(event.target.value)}
        />
        <AlertDialogFooter>
          <AlertDialogCancel>{t('lyrics.cancel')}</AlertDialogCancel>
          <Button
            disabled={text.trim() === written}
            onClick={() => {
              actions.dispatch({ type: 'verseText', verse, text })
              onClose()
            }}
          >
            {t('lyrics.save')}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
