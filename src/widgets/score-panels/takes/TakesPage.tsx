import { Download, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { selectRoomLeft, selectTake, selectTakesOf, useTakes, type TakeId } from '@/entities/take'
import { flipped } from '@/shared/lib'
import { useMediaQuery, LAPTOP } from '@piano/ui/lib'
import {
  sayUndo,
  BackButton,
  ScreenHeader,
  ActionBar,
  ActionBarButton,
  ActionBarHost,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { useScoreEditorContext, TAKES_PAGE } from '@/features/edit-score'
import { TakeList } from './TakeList'
import { RecordReview } from './RecordReview'

export function TakesPage() {
  const { t } = useTranslation('editor')
  const { takes } = useScoreEditorContext()
  const { page } = takes
  const room = useTakes(selectRoomLeft)
  const list = useTakes(useShallow((state) => selectTakesOf(state, takes.pieceId)))
  const writing = useTakes((state) =>
    page.kind === 'write' ? selectTake(state, page.id) : undefined,
  )
  const [picked, setPicked] = useState<ReadonlySet<TakeId> | null>(null)
  const laptop = useMediaQuery(LAPTOP)
  const [pickedId, setPickedId] = useState<TakeId | null>(null)
  const reviewed = laptop
    ? (writing ?? list.find((take) => take.id === pickedId) ?? list[0])
    : undefined
  const chosen = picked ? list.filter((take) => picked.has(take.id)) : []
  const acting = chosen.length > 0 ? chosen : list
  const selecting = picked !== null && (!writing || laptop) && list.length > 0
  const choose = (id: TakeId) => setPicked((now) => flipped(now ?? new Set(), id))
  const download = () => {
    for (const take of acting) takes.download(take)
    setPicked(null)
  }
  const remove = () => {
    const undos = acting.map((take) => takes.remove(take.id)).reverse()
    setPicked(null)
    sayUndo(t('recorder.deletedMany', { count: acting.length }), () => {
      for (const undo of undos) undo()
    })
  }
  const title =
    writing && !laptop
      ? t('review.title')
      : selecting
        ? chosen.length > 0
          ? t('recorder.selected', { count: chosen.length })
          : t('recorder.selectTitle')
        : t('recorder.title')
  if (!takes.open) return null
  const close = () => {
    setPicked(null)
    takes.leave()
  }
  return (
    <div
      role="region"
      aria-label={title}
      data-sidebar="focus"
      className="group/main fixed inset-0 z-40 overflow-y-auto bg-background"
    >
      <ActionBarHost>
        <div className="flex flex-col gap-2 [--gutter:--spacing(4)] px-gutter-safe pt-safe pb-foot-6 landscape-phone:pr-action-bar lg:gap-6 lg:pt-1.5 lg:[--gutter:--spacing(6)]">
          <ScreenHeader
            title={title}
            back={
              <BackButton onClick={writing && !laptop ? () => takes.show(TAKES_PAGE) : close} />
            }
            tools={
              (!writing || laptop) && list.length > 0 ? (
                <Button variant="bar" onClick={() => setPicked(selecting ? null : new Set())}>
                  {t(selecting ? 'recorder.cancel' : 'recorder.select')}
                </Button>
              ) : undefined
            }
          />
          {writing && !laptop ? (
            <RecordReview take={writing} />
          ) : (
            <div className="flex flex-col gap-4 lg:ps-18 lg:pe-4">
              {page.kind === 'takes' && page.nothingPlayed ? (
                <p role="status">{t('recorder.nothing')}</p>
              ) : null}
              {room === 0 ? <p>{t('recorder.full')}</p> : null}
              <TakeList
                list={list}
                picked={selecting ? picked : null}
                onChoose={choose}
                {...(reviewed
                  ? {
                      current: reviewed.id,
                      onPick: (id: TakeId) => {
                        setPickedId(id)
                        if (writing) takes.show(TAKES_PAGE)
                      },
                    }
                  : {})}
              />
              {reviewed && !selecting ? (
                <section aria-label={t('review.title')} className="mt-2 flex flex-col gap-4">
                  <RecordReview key={reviewed.id} take={reviewed} />
                </section>
              ) : null}
              {selecting ? (
                <ActionBar label={title} purpose="selection">
                  <ActionBarButton
                    label={t(chosen.length > 0 ? 'recorder.download' : 'recorder.downloadAll')}
                    icon={Download}
                    onClick={download}
                  />
                  <ActionBarButton
                    label={t(chosen.length > 0 ? 'recorder.delete' : 'recorder.deleteAll')}
                    icon={Trash2}
                    destructive
                    onClick={remove}
                  />
                </ActionBar>
              ) : null}
            </div>
          )}
        </div>
      </ActionBarHost>
    </div>
  )
}
