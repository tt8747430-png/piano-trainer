import { Link } from '@tanstack/react-router'
import { Download, NotebookPen, Trash2 } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import type { Take } from '@/entities/take'
import { ButtonPlaceContext, ActionMenu, PlayButton, sayUndo, Row } from '@piano/ui'
import { cn } from '@piano/ui/lib'
import { useScoreEditorContext } from '@/features/edit-score'
import { useTakeDetail, useTakeTitle } from './use-take-title'
import { TakeName } from './TakeName'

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
  onChoose: () => void
  current?: boolean
  onPick?: () => void
}) {
  const { t } = useTranslation('editor')
  const { takes } = useScoreEditorContext()
  const name = useId()
  const title = useTakeTitle(take)
  const detail = useTakeDetail(take)
  if (chosen !== undefined)
    return (
      <li>
        <Row as="check" title={title} detail={detail} checked={chosen} onCheckedChange={onChoose} />
      </li>
    )
  return (
    <li
      aria-labelledby={name}
      className={cn(
        'flex min-h-16 items-center gap-3 py-2 pr-1 pl-3',
        onPick && 'card',
        current && 'bg-muted',
      )}
    >
      <PlayButton
        label={t('recorder.play')}
        playing={playing}
        onPlay={onPlay}
        className={cn(current && 'bg-card hover:bg-card/70')}
      />
      <div className="min-w-0 flex-1">
        <TakeName
          take={take}
          title={
            onPick ? (
              <button
                type="button"
                id={name}
                aria-current={current}
                onClick={onPick}
                className="flex min-h-11 w-full items-center truncate text-left lg:min-h-10"
              >
                {title}
              </button>
            ) : (
              <Link
                id={name}
                to="/edit/$pieceId/takes/$takeId"
                params={{ pieceId: take.pieceId, takeId: take.id }}
                className="flex min-h-11 items-center truncate lg:min-h-10"
              >
                {title}
              </Link>
            )
          }
        />
      </div>
      <ButtonPlaceContext value="row">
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
      </ButtonPlaceContext>
    </li>
  )
}
