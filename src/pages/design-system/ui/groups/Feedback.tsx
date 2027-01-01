import { parseNumerals } from '@piano/music'
import { ItemPicture } from '@piano/ui/music'
import { Bookmark, Check, Music } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  Avatar,
  Notice,
  ProgressBar,
  LevelMark,
  say,
  sayUndo,
  Skeleton,
  Spinner,
  Toaster,
  StatusDot,
  Button,
  Badge,
} from '@piano/ui'
import { Kbd } from '@piano/ui/primitives/kbd'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'
import { SCORE } from './example-score'

const PAINTS = ['sand', 'sky', 'grass', 'yellow', 'lilac', 'plain'] as const

const KEYS = ['⌘', 'K'] as const
const LINE = 'I vi IV V'
const FUNCTIONS = written(
  { kind: 'functions' as const, chords: [...(parseNumerals(LINE) ?? [])], minor: false },
  `{ kind: 'functions', chords: [...(parseNumerals('${LINE}') ?? [])], minor: false }`,
  parseNumerals,
)
const nothing = () => undefined
const CHORD_BARS = [['C'], ['Am'], ['F', 'G']]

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
              <Button tone="link" onClick={() => set(true)}>
                {t('words.showAgain')}
              </Button>
            )
          }
        </Live>
        <Show wide title={t('shows.news')}>
          <Notice kind="news" line={t('words.newVersion')}>
            <Button tone="ghost" onClick={nothing}>
              {t('words.later')}
            </Button>
            <Button tone="primary" onClick={nothing}>
              {t('words.update')}
            </Button>
          </Notice>
        </Show>
        <Show wide title={t('shows.newsBusy')}>
          <Notice kind="news" busy line={t('words.restarting')} />
        </Show>
      </Specimen>
      <Specimen name="Toaster">
        <Show mounted={<Toaster />}>
          <Button
            tone="outline"
            onClick={written(
              () => say(t('words.saved')),
              (print) => `() => say(${print(t('words.saved'))})`,
              say,
            )}
          >
            {t('words.save')}
          </Button>
        </Show>
        <Show mounted={<Toaster />} title={t('shows.withUndo')}>
          <Button
            tone="outline"
            onClick={written(
              () => sayUndo(t('words.deleted'), () => say(t('words.saved'))),
              (print) =>
                `() => sayUndo(${print(t('words.deleted'))}, () => say(${print(t('words.saved'))}))`,
              sayUndo,
              say,
            )}
          >
            {t('words.delete')}
          </Button>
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
            <ProgressBar done={6} total={8} tone="blue" label={t('words.practice')} />
          </div>
          <div className="flex">
            <ProgressBar done={4} total={8} tone="ink" label={t('words.practice')} />
          </div>
          <div className="flex">
            <ProgressBar done={2} total={8} tone="soft" label={t('words.practice')} />
          </div>
        </Show>
      </Specimen>
      <Specimen name="LevelMark">
        <Show>
          <LevelMark rank={1} label={t('words.easy')} />
          <LevelMark rank={2} label={t('words.medium')} />
          <LevelMark rank={3} label={t('words.hard')} />
          <LevelMark rank={4} label={t('words.expert')} />
        </Show>
        <Show title={t('shows.levelTiles')}>
          <LevelMark rank={1} size="tile" label={t('words.easy')} />
          <LevelMark rank={2} size="tile" label={t('words.medium')} />
          <LevelMark rank={3} size="tile" label={t('words.hard')} />
          <LevelMark rank={4} size="tile" label={t('words.expert')} />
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
      <Specimen name="Avatar">
        <Show>
          <Avatar name={t('words.composer')} size="large" />
          <Avatar name={t('words.composer')} size="large" picture="piano" />
          <Avatar name={null} size="large" />
          <Avatar name={t('words.composer')} size="huge" />
        </Show>
        <Show title={t('shows.overlapping')}>
          <span className="flex">
            <Avatar name={t('words.composer')} size="medium" className="-me-1.5 ring-2 ring-card" />
            <Avatar
              name={t('words.song')}
              size="medium"
              picture="guitar"
              className="-me-1.5 ring-2 ring-card"
            />
          </span>
        </Show>
      </Specimen>
      <Specimen name="ItemPicture">
        <Show title={t('shows.sizes')}>
          <ItemPicture picture={{ kind: 'icon', icon: Music, paint: 'sky' }} size="small" />
          <ItemPicture picture={{ kind: 'icon', icon: Music, paint: 'sky' }} size="row" />
          <ItemPicture picture={{ kind: 'icon', icon: Music, paint: 'sky' }} size="card" />
          <ItemPicture picture={{ kind: 'icon', icon: Music, paint: 'sky' }} size="large" />
        </Show>
        <Show title={t('shows.wide')} wide>
          <ItemPicture
            picture={{ kind: 'opening', opening: SCORE, paint: 'yellow' }}
            size="wide"
            className="w-72"
          />
        </Show>
        <Show title={t('shows.badgeColours')}>
          {PAINTS.map((paint) => (
            <ItemPicture key={paint} picture={{ kind: 'icon', icon: Music, paint }} size="row" />
          ))}
        </Show>
        <Show title={t('shows.text')}>
          <ItemPicture picture={{ kind: 'word', text: '4/4', paint: 'sand' }} size="row" />
        </Show>
        <Show title={t('shows.signs')}>
          <ItemPicture picture={{ kind: 'sign', sign: '♯', paint: 'yellow' }} size="row" />
          <ItemPicture picture={{ kind: 'sign', sign: '𝄞', paint: 'sky' }} size="row" />
          <ItemPicture picture={{ kind: 'sign', sign: '𝄐', paint: 'lilac' }} size="row" />
        </Show>
        <Show title={t('shows.openingOnColour')}>
          <ItemPicture picture={{ kind: 'opening', opening: SCORE, paint: 'yellow' }} size="card" />
          <ItemPicture picture={{ kind: 'opening', opening: null, paint: 'grass' }} size="card" />
        </Show>
        <Show title={t('shows.chords')}>
          <ItemPicture picture={{ kind: 'chords', bars: CHORD_BARS, paint: 'sand' }} size="card" />
          <ItemPicture
            picture={{ kind: 'chords', bars: CHORD_BARS, paint: 'lilac' }}
            size="wide"
            className="w-72"
          />
        </Show>
        <Show title={t('shows.functions')}>
          <ItemPicture picture={FUNCTIONS} size="card" />
        </Show>
        <Show title={t('shows.pages')}>
          <ItemPicture picture={{ kind: 'pages', paint: 'grass' }} size="card" />
          <ItemPicture
            picture={{
              kind: 'pages',
              paint: 'sky',
              openings: [SCORE, SCORE, SCORE, SCORE],
              owner: t('words.song'),
            }}
            size="card"
          />
        </Show>
        <Show title={t('shows.favourites')}>
          <ItemPicture picture={{ kind: 'favourites' }} size="card" />
        </Show>
      </Specimen>
      <Specimen name="Kbd">
        <Show>
          {KEYS.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </Show>
      </Specimen>
      <Specimen name="Badge">
        <Show>
          <Badge>{t('words.easy')}</Badge>
          <Badge tone="green" icon={Check}>
            {t('words.learned')}
          </Badge>
        </Show>
        <Show title={t('shows.badgeColours')}>
          <Badge tone="green">{t('words.easy')}</Badge>
          <Badge tone="yellow">{t('words.easy')}</Badge>
          <Badge tone="sky">{t('words.easy')}</Badge>
          <Badge tone="violet">{t('words.easy')}</Badge>
        </Show>
        <Show title={t('shows.badgeMedium')}>
          <Badge size="medium">{t('words.easy')}</Badge>
        </Show>
        <Show title={t('shows.countWithIcon')}>
          <Badge icon={Bookmark} label={t('words.saves')}>
            {24}
          </Badge>
        </Show>
      </Specimen>
    </>
  )
}
