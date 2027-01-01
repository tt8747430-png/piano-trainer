import { Download, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { selectRoomLeft, selectTake, selectTakesOf, useTakes, type TakeId } from '@/entities/take'
import { withChosen } from '@/shared/lib'
import {
  cn,
  elementIn,
  useMediaQuery,
  useRangeChoice,
  useShortcuts,
  useSlideChoice,
  LAPTOP,
} from '@piano/ui/lib'
import {
  sayUndo,
  ScreenHeader,
  Toolbar,
  PageToolbarHost,
  Button,
  useFocusKept,
  useSelectMode,
} from '@piano/ui'
import { useScoreEditorContext, TAKES_PAGE } from '@/features/edit-score'
import { TakeList } from './TakeList'
import { RecordReview } from './RecordReview'

const NONE: ReadonlySet<TakeId> = new Set()

export function TakesPage() {
  const { t } = useTranslation('editor')
  const { t: common } = useTranslation('common')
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
  const region = useRef<HTMLDivElement>(null)
  const choose = useRangeChoice(
    list.map((take) => take.id),
    {
      has: (id) => picked?.has(id) === true,
      choose: (ids, on) => setPicked((now) => withChosen(now ?? new Set(), ids, on)),
    },
  )
  useSlideChoice(region, {
    on: selecting,
    ids: list.map((take) => take.id),
    chosen: picked ?? NONE,
    onChoose: setPicked,
  })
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
  const close = () => {
    setPicked(null)
    takes.leave()
  }
  useFocusKept(takes.open, () => elementIn(region.current, 'h1', HTMLElement))
  const back = writing && !laptop ? () => takes.show(TAKES_PAGE) : close
  useSelectMode(takes.open && selecting, () => setPicked(null))
  useShortcuts(title, [{ label: common('back'), combo: { key: 'Escape' }, run: back }], {
    enabled: takes.open && !selecting,
  })
  if (!takes.open) return null
  return (
    <div
      ref={region}
      role="region"
      aria-label={title}
      data-sidebar="focus"
      className="group/main fixed inset-0 z-cover overflow-y-auto bg-background [--gutter:--spacing(4)] lg:[--gutter:--spacing(6)]"
    >
      <PageToolbarHost>
        <div className="flex flex-col gap-2 px-gutter-safe pt-safe pb-foot-6 landscape-phone:pr-page-toolbar lg:gap-6 lg:pt-2">
          <ScreenHeader
            title={title}
            back={selecting ? undefined : { onClick: back }}
            tools={
              (!writing || laptop) && list.length > 0 ? (
                <Button tone="outline" onClick={() => setPicked(selecting ? null : new Set())}>
                  {t(selecting ? 'recorder.cancel' : 'recorder.select')}
                </Button>
              ) : undefined
            }
          />
          {writing && !laptop ? (
            <RecordReview take={writing} />
          ) : (
            <div className={cn('flex flex-col gap-4', !selecting && 'lg:ps-18')}>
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
                <Toolbar at="selection" label={title}>
                  <Button icon={Download} onClick={download}>
                    {t(chosen.length > 0 ? 'recorder.download' : 'recorder.downloadAll')}
                  </Button>
                  <Button icon={Trash2} tone="destructive-ghost" onClick={remove}>
                    {t(chosen.length > 0 ? 'recorder.delete' : 'recorder.deleteAll')}
                  </Button>
                </Toolbar>
              ) : null}
            </div>
          )}
        </div>
      </PageToolbarHost>
    </div>
  )
}
