import { Music, Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  Avatar,
  CheckMark,
  FilterIcon,
  KeysIcon,
  Notice,
  OpensPageChevron,
  Problem,
  ProgressBar,
  ProgressRing,
  LevelMark,
  say,
  Skeleton,
  Spinner,
  ItemSummary,
  Toaster,
  AppLogo,
  LearnedBadge,
  StrokeIcon,
  SavesCount,
  UpNextBadge,
  IconTile,
  StatusDot,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Kbd } from '@piano/ui/primitives/kbd'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const PAINTS = ['sand', 'sky', 'grass', 'yellow', 'lilac', 'plain'] as const

const KEYS = ['⌘', 'K'] as const

export function Feedback() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Notice">
        <Live start={true} wide>
          {(shown, set) =>
            shown ? (
              <Notice
                line={t('words.offline')}
                detail={t('words.offlineDetail')}
                onClose={() => set(false)}
              />
            ) : (
              <Button variant="link" onClick={() => set(true)}>
                {t('words.showAgain')}
              </Button>
            )
          }
        </Live>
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
          <div className="flex">
            <ProgressBar done={4} total={8} tone="ink" label={t('words.practice')} />
          </div>
          <div className="flex">
            <ProgressBar done={2} total={8} tone="soft" label={t('words.practice')} />
          </div>
        </Show>
        <Show wide>
          <ProgressBar done={3} total={8} label={t('words.practice')} count={t('words.count')} />
        </Show>
        <Show wide>
          <ProgressBar
            done={3}
            total={8}
            label={t('words.practice')}
            count={t('words.count')}
            countPlace="above"
          />
        </Show>
      </Specimen>
      <Specimen name="ProgressRing">
        <Show>
          <ProgressRing share={0.6}>
            <KeysIcon aria-hidden className="size-5" />
          </ProgressRing>
        </Show>
      </Specimen>
      <Specimen name="LevelMark">
        <Show>
          <LevelMark rank={1} label={t('words.easy')} />
          <LevelMark rank={2} label={t('words.medium')} />
          <LevelMark rank={3} label={t('words.hard')} />
          <LevelMark rank={4} label={t('words.expert')} />
        </Show>
      </Specimen>
      <Specimen name="StatusDot">
        <Show>
          <StatusDot state="idle" />
          <StatusDot state="busy" />
          <StatusDot state="good" />
          <StatusDot state="attention" />
          <StatusDot state="failed" />
        </Show>
        <Show title={t('shows.published')}>
          <StatusDot state="good">{t('shows.published')}</StatusDot>
        </Show>
        <Show title={t('shows.changed')}>
          <StatusDot state="attention">{t('shows.changed')}</StatusDot>
        </Show>
        <Show title={t('shows.unpublished')}>
          <StatusDot state="idle">{t('shows.unpublished')}</StatusDot>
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
          <Avatar name={t('words.composer')} size="row" picture="piano" />
          <Avatar name={null} size="row" />
          <Avatar name={t('words.composer')} size="hero" />
        </Show>
        <Show>
          <span className="flex">
            <Avatar name={t('words.composer')} size="stack" />
            <Avatar name={t('words.song')} size="stack" picture="guitar" />
          </span>
        </Show>
      </Specimen>
      <Specimen name="IconTile">
        <Show>
          {PAINTS.map((paint) => (
            <IconTile key={paint} icon={Music} paint={paint} />
          ))}
        </Show>
        <Show>
          {PAINTS.map((paint) => (
            <IconTile key={paint} icon={Music} paint={paint} size="medium" />
          ))}
        </Show>
        <Show>
          {PAINTS.map((paint) => (
            <IconTile key={paint} icon={Music} paint={paint} size="large" />
          ))}
        </Show>
        <Show>
          <IconTile icon={Play} paint="yellow" size="medium" />
          <IconTile numeral={3} paint="sky" />
          <IconTile numeral={3} paint="sky" size="large" />
        </Show>
      </Specimen>
      <Specimen name="ItemSummary">
        <Show>
          <ItemSummary
            mark={<IconTile icon={Music} paint="sand" />}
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
      <Specimen name="OpensPageChevron">
        <Show>
          <OpensPageChevron />
        </Show>
      </Specimen>
      <Specimen name="LearnedBadge">
        <Show>
          <LearnedBadge label={t('words.learned')} />
        </Show>
      </Specimen>
      <Specimen name="UpNextBadge">
        <Show>
          <UpNextBadge />
        </Show>
      </Specimen>
      <Specimen name="SavesCount">
        <Show>
          <SavesCount count={24} label={t('words.saves')} />
        </Show>
      </Specimen>
      <Specimen name="AppLogo">
        <Show>
          <AppLogo />
        </Show>
      </Specimen>
      <Specimen name="StrokeIcon">
        <Show>
          <StrokeIcon>
            <path d="M4 7h16M4 12h16M4 17h10" />
          </StrokeIcon>
        </Show>
      </Specimen>
    </>
  )
}
