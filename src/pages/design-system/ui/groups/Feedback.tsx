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
  Toaster,
  TileMark,
  AppIcon,
  InitialMark,
  KindTile,
  LearnedBadge,
  LineIcon,
  SavesCount,
  NextMark,
  StandingLine,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Kbd } from '@piano/ui/primitives/kbd'
import { written } from '../../model/code-of'
import { Show, Specimen } from '../Specimen'

const PAINTS = ['sand', 'sky', 'grass', 'yellow', 'lilac', 'plain'] as const

const KEYS = ['⌘', 'K'] as const

export function Feedback() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Notice">
        <Show wide>
          <Notice
            line={t('words.offline')}
            detail={t('words.offlineDetail')}
            onClose={() => undefined}
          />
        </Show>
      </Specimen>
      <Specimen name="Toaster">
        <Show mounted={<Toaster />}>
          <Button
            variant="outline"
            onClick={written(() => say(t('words.saved')), `() => say('${t('words.saved')}')`, say)}
          >
            {t('words.save')}
          </Button>
        </Show>
      </Specimen>
      <Specimen name="Problem">
        <Show>
          <Problem>{t('words.titleError')}</Problem>
        </Show>
      </Specimen>
      <Specimen name="Spinner">
        <Show>
          <Spinner />
        </Show>
      </Specimen>
      <Specimen name="Skeleton">
        <Show>
          <Skeleton className="h-5 w-64" />
        </Show>
      </Specimen>
      <Specimen name="ProgressBar">
        <Show wide>
          <div className="flex">
            <ProgressBar done={3} total={8} label={t('words.practice')} />
          </div>
          <div className="flex">
            <ProgressBar done={6} total={8} tone="primary" label={t('words.practice')} />
          </div>
        </Show>
      </Specimen>
      <Specimen name="ProgressMeter">
        <Show wide>
          <ProgressMeter done={3} total={8} count={t('words.count')} said={t('words.count')} />
        </Show>
      </Specimen>
      <Specimen name="ProgressRing">
        <Show>
          <ProgressRing share={0.6}>
            <KeysIcon aria-hidden className="size-5" />
          </ProgressRing>
        </Show>
      </Specimen>
      <Specimen name="RankMark">
        <Show>
          <RankMark rank={1} label={t('words.easy')} />
          <RankMark rank={3} label={t('words.hard')} />
        </Show>
      </Specimen>
      <Specimen name="StatusMark">
        <Show>
          <StatusMark busy={false} tone="bg-learned" />
          <StatusMark busy tone="bg-learned" />
        </Show>
      </Specimen>
      <Specimen name="CheckMark">
        <Show>
          <CheckMark checked />
          <CheckMark checked={false} />
        </Show>
      </Specimen>
      <Specimen name="Avatar">
        <Show>
          <Avatar name={t('words.composer')} size="row" />
          <Avatar name={t('words.composer')} size="hero" />
        </Show>
      </Specimen>
      <Specimen name="TileMark">
        <Show>
          {PAINTS.map((paint) => (
            <TileMark key={paint} icon={Music} paint={paint} />
          ))}
        </Show>
      </Specimen>
      <Specimen name="PlayTile">
        <Show>
          <PlayTile />
        </Show>
      </Specimen>
      <Specimen name="ThingHead">
        <Show>
          <ThingHead
            mark={<TileMark icon={Music} paint="sand" />}
            name={t('words.song')}
            line={t('words.composer')}
          />
        </Show>
      </Specimen>
      <Specimen name="Kbd">
        <Show>
          {KEYS.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </Show>
      </Specimen>
      <Specimen name="KeysIcon">
        <Show>
          <KeysIcon aria-hidden className="size-6" />
        </Show>
      </Specimen>
      <Specimen name="FilterIcon">
        <Show>
          <FilterIcon aria-hidden className="size-6" />
        </Show>
      </Specimen>
      <Specimen name="OpensMark">
        <Show>
          <OpensMark />
        </Show>
      </Specimen>
      <Specimen name="LearnedBadge">
        <Show>
          <LearnedBadge label={t('words.learned')} />
        </Show>
      </Specimen>
      <Specimen name="NextMark">
        <Show>
          <NextMark />
        </Show>
      </Specimen>
      <Specimen name="StandingLine">
        <Show title={t('shows.published')}>
          <StandingLine standing="published" />
        </Show>
        <Show title={t('shows.changed')}>
          <StandingLine standing="changed" />
        </Show>
        <Show title={t('shows.unpublished')}>
          <StandingLine standing="unpublished" />
        </Show>
      </Specimen>
      <Specimen name="SavesCount">
        <Show>
          <SavesCount count={24} label={t('words.saves')} />
        </Show>
      </Specimen>
      <Specimen name="KindTile">
        <Show>
          <KindTile icon={Music} />
        </Show>
      </Specimen>
      <Specimen name="InitialMark">
        <Show>
          <InitialMark name={t('words.composer')} size="row" />
        </Show>
      </Specimen>
      <Specimen name="AppIcon">
        <Show>
          <AppIcon />
        </Show>
      </Specimen>
      <Specimen name="LineIcon">
        <Show>
          <LineIcon>
            <path d="M4 7h16M4 12h16M4 17h10" />
          </LineIcon>
        </Show>
      </Specimen>
    </>
  )
}
