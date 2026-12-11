import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { Download } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { factsOf, useRepertoire } from '@/entities/piece'
import { isTakeId, selectTake, useTakes, useTakesStoreApi, type Take } from '@/entities/take'
import { deleteTake } from '@/features/manage-items'
import {
  BackButton,
  ButtonLink,
  DangerGroup,
  RowButton,
  NotFound,
  PlayButton,
  RoundButton,
  sayUndo,
  ScreenHeader,
} from '@/shared/ui'
import { useLocale } from '@/shared/i18n'
import { TakeRoll } from '@/widgets/score-view'
import { clockTime } from '../model/clock-time'
import { wholeTake, type KeptBars } from '../model/kept-bars'
import { useTakeDownload } from '../model/use-take-download'
import { useSongTitle } from '../model/use-song-title'
import { useTakePlay } from '../model/use-take-play'
import { useTakeTitle } from '../model/use-take-title'
import { KeepBars } from './KeepBars'
import { TakeNameField } from './TakeNameField'
import { monthDaySaid } from '@/shared/lib'

function TakeView({ take }: { take: Take }) {
  const { t } = useTranslation(['editor', 'music'])
  const locale = useLocale()
  const song = useSongTitle(take.pieceId)
  const played = useRepertoire().piece(take.pieceId)
  const facts = played ? factsOf(played) : null
  const pickup = facts?.pickup ?? false
  const play = useTakePlay()
  const title = useTakeTitle(take)
  const download = useTakeDownload(take)
  const store = useTakesStoreApi()
  const navigate = useNavigate()
  const [kept, setKept] = useState<KeptBars>(() => wholeTake(take))
  const playing = play.playing !== null
  const takes = {
    to: '/edit/$pieceId',
    params: { pieceId: take.pieceId },
    search: { takes: true },
  }
  const remove = () =>
    void navigate({ ...takes, replace: true }).then(() => {
      const undo = deleteTake(store, take.id)
      sayUndo(t('recorder.deleted'), undo)
    })
  return (
    <div className="flex flex-col gap-2 pb-8 lg:gap-6">
      <ScreenHeader
        column="until-laptop"
        title={title}
        back={<BackButton />}
        tools={<RoundButton label={t('recorder.download')} icon={Download} onClick={download} />}
      />
      <div className="page-column flex flex-col gap-4 lg:mx-0 lg:max-w-[73.75rem] lg:px-[calc(3.5rem-var(--gutter))]">
        <TakeNameField take={take} />
        <div className="flex items-center gap-3">
          <PlayButton
            label={t('take.play')}
            playing={playing}
            onClick={() => (playing ? play.stop() : play.playFrom(take, 0))}
            className="size-13"
          />
          <div className="flex min-w-0 flex-col">
            <p className="font-semibold tabular-nums">
              {t('recorder.detail', {
                length: clockTime(take.length),
                bpm: t('music:bpm', { tempo: take.tempo }),
              })}
            </p>
            <p className="truncate text-sm text-muted-foreground">
              {t('take.recorded', { song, day: monthDaySaid(take.made, locale) })}
            </p>
          </div>
        </div>
        <TakeRoll
          take={take}
          kept={kept}
          pickup={pickup}
          playing={play.playing}
          onPlayFrom={(bar) => play.playFrom(take, bar)}
          bars
          className="h-30 lg:h-55"
        />
        <div className="flex w-full flex-col lg:max-w-140">
          <KeepBars
            take={take}
            kept={kept}
            pickup={pickup}
            bars={facts?.bars ?? []}
            onChange={setKept}
          />
          <DangerGroup>
            <RowButton tone="danger" title={t('recorder.delete')} onClick={remove} />
          </DangerGroup>
        </div>
      </div>
    </div>
  )
}

export function TakePage() {
  const { t } = useTranslation('common')
  const { pieceId, takeId } = useParams({ from: '/shell/edit/$pieceId/takes/$takeId' })
  const take = useTakes((state) => (isTakeId(takeId) ? selectTake(state, takeId) : undefined))
  return take ? (
    <TakeView key={take.id} take={take} />
  ) : (
    <NotFound>
      <ButtonLink
        render={<Link to="/edit/$pieceId" params={{ pieceId }} search={{ takes: true }} />}
      >
        {t('notFound.toTakes')}
      </ButtonLink>
    </NotFound>
  )
}
