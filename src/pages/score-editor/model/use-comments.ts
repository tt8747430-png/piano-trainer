import { useTranslation } from 'react-i18next'
import { layerStaff } from '@/features/score-editor'
import { usePieces, type ScoreComment } from '@/entities/piece'
import { useShortcuts } from '@/shared/lib/shortcuts'
import { useCommentForm } from './comment-form'
import { useEditorState, useScoreEditorContext } from './editor-context'

const EMPTY: readonly ScoreComment[] = []

export function useComments(): readonly ScoreComment[] {
  const { meta } = useScoreEditorContext()
  return usePieces((state) => state.comments?.[meta.id] ?? EMPTY)
}

export function useCurrentComment(comments: readonly ScoreComment[]): ScoreComment | undefined {
  const caret = useEditorState((state) => state.caret)
  const layer = useEditorState((state) => state.layer)
  const chosen = useCommentForm((state) => state.chosen)
  const staff = layer === 'chords' ? null : layerStaff(layer)
  const here = comments.filter((comment) => comment.at === caret && comment.staff === staff)
  return here.find((comment) => comment.id === chosen) ?? here[0]
}

export function useCommentShortcuts() {
  const { t } = useTranslation('editor')
  const comments = useComments()
  const current = useCurrentComment(comments)
  const open = useCommentForm((state) => state.open)
  useShortcuts(t('comments.title'), [
    {
      label: t('comments.create'),
      combo: { code: 'KeyC', alt: true },
      run: () => open({ kind: 'create' }),
    },
    ...(current
      ? [
          {
            label: t('comments.reply'),
            combo: { code: 'KeyR', alt: true },
            run: () => open({ kind: 'reply', id: current.id }),
          },
        ]
      : []),
  ])
}
