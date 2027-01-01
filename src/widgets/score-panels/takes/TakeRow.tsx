import { Link } from '@tanstack/react-router'
import { Download, NotebookPen, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Take } from '@/entities/take'
import { ActionMenu, PlayButton, sayUndo, Row } from '@piano/ui'
import { cn, SLIDE_ROW_HOOK } from '@piano/ui/lib'
import { useScoreEditorContext } from '@/features/edit-score'
import { useLongPress } from '@/shared/lib'
import { useTakeDetail, useTakeTitle } from './use-take-title'

export function TakeRow({
  take,
  playing,
  onPlay,
  chosen,
  onChoose,
  current,
  onPick,
}: {
  take: Take
  playing: boolean
  onPlay: () => void
  chosen?: boolean
  onChoose: (range: boolean) => void
  current?: boolean
  onPick?: () => void
}) {
  const { t } = useTranslation('editor')
  const { takes } = useScoreEditorContext()
  const title = useTakeTitle(take)
  const detail = useTakeDetail(take)
  const hold = useLongPress({ onLongPress: () => onChoose(false) })
  if (chosen !== undefined)
    return (
      <li {...SLIDE_ROW_HOOK.on(take.id)}>
        <Row
          as="check"
          tick="first"
          title={title}
          detail={detail}
          checked={chosen}
          onCheckedChange={(_, range) => onChoose(range)}
        />
      </li>
    )
  const menu = (
    <ActionMenu
      label={t('recorder.more')}
      actions={[
        ...(onPick
          ? []
          : [
              {
                key: 'write',
                label: t('review.open'),
                icon: NotebookPen,
                onSelect: () => takes.show({ kind: 'write', id: take.id }),
              },
            ]),
        {
          key: 'download',
          label: t('recorder.download'),
          icon: Download,
          onSelect: () => takes.download(take),
        },
        {
          key: 'delete',
          label: t('recorder.delete'),
          icon: Trash2,
          destructive: true,
          onSelect: () => {
            const undo = takes.remove(take.id)
            sayUndo(t('recorder.deleted'), undo)
          },
        },
      ]}
    />
  )
  return (
    <li
      className={cn('flex items-center ps-3', onPick && 'card', current && 'chosen-row')}
      {...SLIDE_ROW_HOOK.on(take.id)}
      {...hold}
    >
      <PlayButton label={t('recorder.play')} playing={playing} onPlay={onPlay} />
      <div className="min-w-0 flex-1">
        {onPick ? (
          <Row
            size="place"
            title={title}
            detail={detail}
            current={current === true}
            onClick={onPick}
            controls={menu}
          />
        ) : (
          <Row
            as="link"
            size="place"
            title={title}
            detail={detail}
            render={
              <Link
                to="/edit/$pieceId/takes/$takeId"
                params={{ pieceId: take.pieceId, takeId: take.id }}
              />
            }
            controls={menu}
          />
        )}
      </div>
    </li>
  )
}
