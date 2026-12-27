import { Music } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  Avatar,
  CheckMark,
  FilterIcon,
  KeysIcon,
  Notice,
  OpensMark,
  PlayTile,
  Problem,
  ProgressBar,
  ProgressMeter,
  ProgressRing,
  RankMark,
  say,
  Skeleton,
  Spinner,
  StatusMark,
  ThingHead,
  TileMark,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Kbd } from '@piano/ui/primitives/kbd'
import { Show, Specimen } from '../Specimen'

const PAINTS = ['sand', 'sky', 'grass', 'yellow', 'lilac', 'plain'] as const

const KEYS = ['⌘', 'K'] as const

export function Feedback() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Notice" about={t('about.Notice')}>
        <Show wide>
          <Notice
            line={t('words.offline')}
            detail={t('words.offlineDetail')}
            onClose={() => undefined}
          />
        </Show>
      </Specimen>
      <Specimen name="Toaster" about={t('about.Toaster')}>
        <Show>
          <Button variant="outline" onClick={() => say(t('words.saved'))}>
            {t('words.save')}
          </Button>
        </Show>
      </Specimen>
      <Specimen name="Problem" about={t('about.Problem')}>
        <Show>
          <Problem>{t('words.titleError')}</Problem>
        </Show>
      </Specimen>
      <Specimen name="Spinner" about={t('about.Spinner')}>
        <Show>
          <Spinner />
        </Show>
      </Specimen>
      <Specimen name="Skeleton" about={t('about.Skeleton')}>
        <Show>
          <Skeleton className="h-5 w-64" />
        </Show>
      </Specimen>
      <Specimen name="ProgressBar" about={t('about.ProgressBar')}>
        <Show wide>
          <ProgressBar done={3} total={8} label={t('words.practice')} />
        </Show>
      </Specimen>
      <Specimen name="ProgressMeter" about={t('about.ProgressMeter')}>
        <Show wide>
          <ProgressMeter done={3} total={8} count={t('words.count')} said={t('words.count')} />
        </Show>
      </Specimen>
      <Specimen name="ProgressRing" about={t('about.ProgressRing')}>
        <Show>
          <ProgressRing share={0.6}>
            <KeysIcon aria-hidden className="size-5" />
          </ProgressRing>
        </Show>
      </Specimen>
      <Specimen name="RankMark" about={t('about.RankMark')}>
        <Show>
          <RankMark rank={1} label={t('words.easy')} />
          <RankMark rank={3} label={t('words.hard')} />
        </Show>
      </Specimen>
      <Specimen name="StatusMark" about={t('about.StatusMark')}>
        <Show>
          <StatusMark busy={false} tone="bg-learned" />
          <StatusMark busy tone="bg-learned" />
        </Show>
      </Specimen>
      <Specimen name="CheckMark" about={t('about.CheckMark')}>
        <Show>
          <CheckMark checked />
          <CheckMark checked={false} />
        </Show>
      </Specimen>
      <Specimen name="Avatar" about={t('about.Avatar')}>
        <Show>
          <Avatar name={t('words.composer')} size="row" />
          <Avatar name={t('words.composer')} size="hero" />
        </Show>
      </Specimen>
      <Specimen name="TileMark" about={t('about.TileMark')}>
        <Show>
          {PAINTS.map((paint) => (
            <TileMark key={paint} icon={Music} paint={paint} />
          ))}
        </Show>
      </Specimen>
      <Specimen name="PlayTile" about={t('about.PlayTile')}>
        <Show>
          <PlayTile />
        </Show>
      </Specimen>
      <Specimen name="ThingHead" about={t('about.ThingHead')}>
        <Show>
          <ThingHead
            mark={<TileMark icon={Music} paint="sand" />}
            name={t('words.song')}
            line={t('words.composer')}
          />
        </Show>
      </Specimen>
      <Specimen name="Kbd" about={t('about.Kbd')}>
        <Show>
          {KEYS.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </Show>
      </Specimen>
      <Specimen name="KeysIcon" about={t('about.KeysIcon')}>
        <Show>
          <KeysIcon aria-hidden className="size-6" />
        </Show>
      </Specimen>
      <Specimen name="FilterIcon" about={t('about.FilterIcon')}>
        <Show>
          <FilterIcon aria-hidden className="size-6" />
        </Show>
      </Specimen>
      <Specimen name="OpensMark" about={t('about.OpensMark')}>
        <Show>
          <OpensMark />
        </Show>
      </Specimen>
    </>
  )
}
