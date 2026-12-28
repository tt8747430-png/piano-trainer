import { Bookmark, Music, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  Avatar,
  Notice,
  FieldError,
  ProgressBar,
  NoteProgress,
  LevelMark,
  say,
  sayUndo,
  Skeleton,
  Spinner,
  Toaster,
  IconTile,
  StatusDot,
  Button,
  Badge,
} from '@piano/ui'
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
                tone="warning"
                onClose={() => set(false)}
              />
            ) : (
              <Button tone="link" onClick={() => set(true)}>
                {t('words.showAgain')}
              </Button>
            )
          }
        </Live>
      </Specimen>
      <Specimen name="Toaster">
        <Show mounted={<Toaster />}>
          <Button
            tone="outline"
            onClick={written(() => say(t('words.saved')), `() => say('${t('words.saved')}')`, say)}
          >
            {t('words.save')}
          </Button>
        </Show>
        <Show mounted={<Toaster />} title={t('shows.withUndo')}>
          <Button
            tone="outline"
            onClick={written(
              () => sayUndo(t('words.deleted'), () => say(t('words.saved'))),
              `() => sayUndo('${t('words.deleted')}', putBack)`,
              sayUndo,
            )}
          >
            {t('words.delete')}
          </Button>
        </Show>
      </Specimen>
      <Specimen name="FieldError">
        <Show>
          <FieldError>{t('words.titleError')}</FieldError>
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
        <Show wide title={t('shows.withCount')}>
          <ProgressBar done={3} total={8} label={t('words.practice')} count={t('words.count')} />
        </Show>
        <Show wide title={t('shows.countAbove')}>
          <ProgressBar
            done={3}
            total={8}
            label={t('words.practice')}
            count={t('words.count')}
            countPlace="above"
          />
        </Show>
      </Specimen>
      <Specimen name="NoteProgress">
        <Show>
          <NoteProgress share={0} />
          <NoteProgress share={0} current />
          <NoteProgress share={0.6} />
          <NoteProgress share={1} />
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
          <Avatar name={t('words.composer')} size="row" />
          <Avatar name={t('words.composer')} size="row" picture="piano" />
          <Avatar name={null} size="row" />
          <Avatar name={t('words.composer')} size="hero" />
        </Show>
        <Show title={t('shows.overlapping')}>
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
        <Show title={t('shows.medium')}>
          {PAINTS.map((paint) => (
            <IconTile key={paint} icon={Music} paint={paint} size="medium" />
          ))}
        </Show>
        <Show title={t('shows.large')}>
          {PAINTS.map((paint) => (
            <IconTile key={paint} icon={Music} paint={paint} size="large" />
          ))}
        </Show>
        <Show title={t('shows.head')}>
          {PAINTS.map((paint) => (
            <IconTile key={paint} icon={Music} paint={paint} size="head" />
          ))}
        </Show>
        <Show title={t('shows.withNumber')}>
          <IconTile icon={Star} paint="yellow" size="medium" />
          <IconTile numeral={3} paint="sky" />
          <IconTile numeral={3} paint="sky" size="large" />
        </Show>
        <Show title={t('shows.signs')}>
          <IconTile sign="♯" paint="yellow" />
          <IconTile sign="𝄞" paint="sky" size="medium" />
          <IconTile sign="𝄐" paint="lilac" size="large" />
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
          <Badge tone="learned" />
          <Badge tone="next" />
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
