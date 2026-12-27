import { Download, MessageSquarePlus, Pencil, Reply, Trash2 } from 'lucide-react'
import { use, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  createComment,
  deleteComments,
  editComment,
  replyToComment,
  restoreComments,
} from '@/features/manage-items'
import {
  topStaff,
  type EditorState,
  barBeatOf,
  useCommentForm,
  useComments,
  useMovementKey,
  useCurrentComment,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import {
  COMMENT_TEXT_MAX,
  commentsInOrder,
  usePiecesStoreApi,
  type ScoreComment,
  layerStaff,
  staffLayer,
} from '@/entities/piece'
import { downloadFile, FILE_FORMATS, fileTitle } from '@/shared/lib'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { DialogField, FormDialog, say } from '@piano/ui'
import { PhonePage } from '@/shared/ui'
import { Button } from '@piano/ui/primitives/button'
import { RecentTools } from './palette-form'
import { PaletteKey, WrittenKeys } from './palette-keys'

function useWhere() {
  const { t } = useTranslation('editor')
  const draft = useEditorState((state) => state.draft)
  return (comment: ScoreComment) => {
    const { bar, beat } = barBeatOf(draft, comment.at)
    return t('comments.where', { bar, beat })
  }
}

export function CommentKeys() {
  const { t, i18n } = useTranslation('editor')
  const { meta, actions } = useScoreEditorContext()
  const movement = useMovementKey()
  const store = usePiecesStoreApi()
  const comments = useComments()
  const current = useCurrentComment(comments)
  const open = useCommentForm((state) => state.open)
  const choose = useCommentForm((state) => state.choose)
  const where = useWhere()
  const ordered = commentsInOrder(comments)
  const inRecent = use(RecentTools) !== null
  const remove = () => {
    if (!current) return
    deleteComments(store, movement, [current.id])
    choose(null)
    say(t('comments.deleted'), {
      label: t('undo'),
      onClick: () => restoreComments(store, movement, [current]),
    })
  }
  const exportAll = () => {
    const when = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', timeStyle: 'short' })
    const text = ordered
      .map((comment) =>
        [
          `${where(comment)} · ${when.format(comment.created)}`,
          comment.text,
          ...comment.replies.map((reply) =>
            t('comments.replyLine', { when: when.format(reply.created), text: reply.text }),
          ),
        ].join('\n'),
      )
      .join('\n\n')
    downloadFile(
      new TextEncoder().encode(`${meta.title}\n\n${text}\n`),
      t('comments.fileName', { title: fileTitle(meta.title) }),
      FILE_FORMATS.text,
    )
  }
  return (
    <>
      {!inRecent && (
        <WrittenKeys written="reason">
          <PaletteKey label={t('comments.create')} onClick={() => open({ kind: 'create' })}>
            <span>
              <MessageSquarePlus aria-hidden />
            </span>
          </PaletteKey>
          {current && (
            <>
              <PaletteKey
                label={t('comments.edit')}
                onClick={() => open({ kind: 'edit', id: current.id })}
              >
                <span>
                  <Pencil aria-hidden />
                </span>
              </PaletteKey>
              <PaletteKey
                label={t('comments.reply')}
                onClick={() => open({ kind: 'reply', id: current.id })}
              >
                <span>
                  <Reply aria-hidden />
                </span>
              </PaletteKey>
            </>
          )}
          {ordered.length > 0 && (
            <PaletteKey label={t('comments.export')} onClick={exportAll}>
              <span>
                <Download aria-hidden />
              </span>
            </PaletteKey>
          )}
          {current && (
            <PaletteKey label={t('comments.delete')} onClick={remove}>
              <span>
                <Trash2 aria-hidden />
              </span>
            </PaletteKey>
          )}
        </WrittenKeys>
      )}
      {!inRecent && ordered.length > 0 && (
        <ul aria-label={t('comments.list')} className="flex flex-col gap-1">
          {ordered.map((comment) => (
            <li key={comment.id}>
              <button
                type="button"
                aria-pressed={comment.id === current?.id}
                onClick={() => {
                  choose(comment.id)
                  actions.dispatch({
                    type: 'place',
                    tick: comment.at,
                    layer: staffLayer(comment.staff),
                  })
                }}
                className="flex w-full flex-col items-start gap-0.5 rounded-control px-3 py-2 text-left hover:bg-muted aria-pressed:bg-muted"
              >
                <span className="text-footnote text-muted-foreground">
                  {where(comment)}
                  {comment.replies.length > 0 &&
                    ` · ${t('comments.replies', { count: comment.replies.length })}`}
                </span>
                <span className="line-clamp-2 text-subhead">{comment.text}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export function CommentDialog() {
  const form = useCommentForm((state) => state.form)
  return form ? (
    <CommentLayer key={form.kind === 'create' ? form.kind : `${form.kind}:${form.id}`} />
  ) : null
}

function placeOf(state: Pick<EditorState, 'caret' | 'layer' | 'draft'>) {
  const layer = state.layer === 'chords' ? topStaff(state.draft) : state.layer
  return { at: state.caret, staff: layerStaff(layer) }
}

function CommentLayer() {
  const { t } = useTranslation('editor')
  const { store: editor } = useScoreEditorContext()
  const movement = useMovementKey()
  const store = usePiecesStoreApi()
  const laptop = useMediaQuery(LAPTOP)
  const comments = useComments()
  const form = useCommentForm((state) => state.form)
  const open = useCommentForm((state) => state.open)
  const choose = useCommentForm((state) => state.choose)
  const editing = form?.kind === 'edit' ? comments.find((each) => each.id === form.id) : undefined
  const [text, setText] = useState(editing?.text ?? '')
  const [opener] = useState(() => document.activeElement)
  const returnTo = () =>
    opener instanceof HTMLElement && opener !== document.body ? opener : false
  const shut = () => open(null)
  const title = form ? t(`comments.${form.kind}`) : ''
  const save = () => {
    const typed = text.trim()
    if (!form || typed === '') return shut()
    if (form.kind === 'edit') editComment(store, movement, form.id, typed)
    else if (form.kind === 'reply') replyToComment(store, movement, form.id, typed)
    else choose(createComment(store, movement, placeOf(editor.getState()), typed))
    shut()
  }
  const field = (
    <DialogField
      label={t('comments.text')}
      placeholder={t('comments.hint')}
      value={text}
      maxLength={COMMENT_TEXT_MAX}
      rows={5}
      autoFocus
      onValue={setText}
    />
  )
  if (laptop)
    return (
      <FormDialog
        open
        onOpenChange={(next) => (next ? undefined : shut())}
        title={title}
        width={480}
        saveLabel={t('comments.save')}
        onSave={save}
        finalFocus={returnTo}
      >
        {field}
      </FormDialog>
    )
  return (
    <PhonePage open title={title} onBack={shut}>
      {field}
      <div className="flex justify-end">
        <Button className="h-11 rounded-pill px-5 font-bold" onClick={save}>
          {t('comments.save')}
        </Button>
      </div>
    </PhonePage>
  )
}
