import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { verseText } from '@/features/score-editor'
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

export function VerseDialog({
  verse,
  open,
  onOpenChange,
}: {
  verse: number
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const written = useEditorState((state) => verseText(state.draft, verse))
  const [text, setText] = useState(written)
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (next) setText(written)
        onOpenChange(next)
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
              onOpenChange(false)
            }}
          >
            {t('lyrics.save')}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
