import { numberFromPickup } from '@piano/music'
import { NoteRoll, takeRoll } from '@piano/ui/music'
import { useServices } from '@/shared/lib/services'
import { useUp, useLocale } from '@piano/ui/lib'
import { Link, useParams, useRouter } from '@tanstack/react-router'
import { Download } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { factsOf, useRepertoire } from '@/entities/piece'
import { isTakeId, selectTake, useTakes, useTakesStoreApi, type Take } from '@/entities/take'
import { deleteTake } from '@/features/manage-items'
import { Group, PlayButton, Row, sayUndo, ScreenHeader, StatusMessage, Button } from '@piano/ui'
import {
  wholeTake,
  type KeptBars,
  useTakePlay,
  useTakeTitle,
  KeepBars,
  TakeNameField,
} from '@/widgets/score-panels'
import { clockTime } from '@/features/edit-score'
import { useTakeDownload } from '../model/use-take-download'
import { useSongTitle } from '../model/use-song-title'
import { monthDaySaid } from '@/shared/lib'

function TakeView({ take }: { take: Take }) {
  const { t } = useTranslation(['editor', 'music'])
  const locale = useLocale()
  const { audio } = useServices()
  const song = useSongTitle(take.pieceId)
  const played = useRepertoire().piece(take.pieceId)
  const facts = played ? factsOf(played) : null
  const barNumber = (index: number) =>
    numberFromPickup(facts?.bars ?? [], index, facts?.pickup ?? false)
  const play = useTakePlay()
  const title = useTakeTitle(take)
  const download = useTakeDownload(take)
  const store = useTakesStoreApi()
  const router = useRouter()
  const goUp = useUp()
  const [kept, setKept] = useState<KeptBars>(() => wholeTake(take))
  const playing = play.playing !== null
  const remove = () => {
    const left = router.subscribe('onResolved', () => {
      left()
      sayUndo(t('recorder.deleted'), deleteTake(store, take.id))
    })
    goUp()
  }
  return (
    <div className="flex flex-col gap-2 pb-8 lg:gap-6 lg:[--page-column:--spacing(220)]">
      <ScreenHeader
        column="at-every-size"
        title={title}
        back
        tools={<Button label={t('recorder.download')} icon={Download} onClick={download} />}
      />
      <div className="page-column flex flex-col gap-4">
        <TakeNameField take={take} />
        <div className="flex items-center gap-3">
          <PlayButton
            label={t('take.play')}
            playing={playing}
            onPlay={() => (playing ? play.stop() : play.playFrom(take, 0))}
            size="large"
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
        <div className="card p-3">
          <NoteRoll
            roll={takeRoll(take)}
            kept={kept}
            barNumber={barNumber}
            playback={{
              playing: play.playing,
              now: () => audio.now(),
              onPlayFrom: (bar) => play.playFrom(take, bar),
            }}
            numbered
            className="h-30 lg:h-55"
          />
        </div>
        <div className="flex w-full flex-col">
          <KeepBars take={take} kept={kept} barNumber={barNumber} onChange={setKept} />
          <Group className="mt-6">
            <Row tone="destructive" title={t('recorder.delete')} onClick={remove} />
          </Group>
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
    <StatusMessage
      look="screen"
      kind="missing"
      action={
        <Button
          tone="outline"
          size="large"
          render={<Link to="/edit/$pieceId" params={{ pieceId }} search={{ takes: true }} />}
        >
          {t('notFound.toTakes')}
        </Button>
      }
    />
  )
}
