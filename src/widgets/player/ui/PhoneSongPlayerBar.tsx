import { useModeTabs, ViewIcon, PlayerBar, PlayerBarButton, PlayerTransport } from '@piano/ui/music'
import { Tabs } from '@base-ui/react/tabs'
import { ArrowUpDown, Cable, Menu, Volume2, type LucideIcon } from 'lucide-react'
import { Fragment, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useAllNotesOff,
  MidiSettingsRows,
  useMidiSummary,
  PianoKeysSettings,
  type PianoKeysShown,
  MicrophoneRow,
  type MicrophoneInput,
} from '@/features/playback'
import { selectSound, useSettings } from '@/entities/settings'
import { cn, useKeyName } from '@piano/ui/lib'
import {
  Group,
  Choice,
  KeysIcon,
  type MenuItem,
  Row,
  Sheet,
  SheetContent,
  BackButton,
  PhoneMenuPanel,
  PhoneMenuRule,
  PhonePage,
} from '@piano/ui'
import { ChoiceRow } from './ChoiceRow'
import {
  chosenOf,
  pickOf,
  playWord,
  type PlayerBarChoice,
  type PlayerBarPlayback,
} from '../model/player-bar'
import {
  FeelRows,
  BalanceRow,
  RepeatsAfterJumpRow,
  FinalGapRow,
  LowCpuRow,
  NotesOffRow,
  CountInRow,
  RepeatsRow,
  SpeedRow,
  TransposeRows,
  type PlayerBarTranspose,
} from './SongPlayerBar'
import { RecordRow, type PlayerBarRecord } from './RecordRow'
import { fileIcon } from './file-icons'

export interface PhonePlace {
  readonly key: string
  readonly icon: LucideIcon
  readonly label: string
  readonly value?: string | undefined
  readonly page?: ReactNode
  readonly onSelect?: () => void
  readonly opens?: boolean
  readonly destructive?: boolean
}

type OwnPage = 'view' | 'options' | 'audio' | 'keys' | 'transpose' | 'midi' | 'export'
type Page = OwnPage | `place:${string}`
const isOwn = (page: Page): page is OwnPage => !page.startsWith('place:')
const DRAWN: ReadonlySet<Page> = new Set<Page>(['options', 'audio', 'keys', 'transpose', 'midi'])

const SIDE_BY_SIDE = 3

export function PhoneSongPlayerBar({
  title,
  saveState,
  playback,
  practice = [],
  audio,
  transpose,
  mode,
  onPractice,
  onEdit,
  waiting,
  keysShown,
  onKeysShown,
  view,
  places = [],
  songRows = [],
  moreRows = [],
  fileActs,
  lastRows = [],
  menu,
  record,
  microphone,
}: {
  title: string
  saveState?: ReactNode
  playback: PlayerBarPlayback
  practice?: readonly PlayerBarChoice[]
  audio?: ReactNode
  transpose?: PlayerBarTranspose | undefined
  mode: 'practice' | 'edit'
  onPractice(): void
  onEdit?: (() => void) | undefined
  waiting?: string | undefined
  keysShown: PianoKeysShown
  onKeysShown: (shown: PianoKeysShown) => void
  view: ReactNode
  places?: readonly PhonePlace[]
  songRows?: readonly PhonePlace[]
  moreRows?: readonly PhonePlace[]
  fileActs: readonly MenuItem[]
  lastRows?: readonly (readonly PhonePlace[])[]
  menu?: { readonly open: boolean; readonly onOpenChange: (open: boolean) => void } | undefined
  record?: PlayerBarRecord | undefined
  microphone?: MicrophoneInput | undefined
}) {
  const { t } = useTranslation(['player', 'common', 'songs'])
  const keyName = useKeyName()
  const midi = useMidiSummary()
  const [ownMenu, setOwnMenu] = useState(false)
  const menuOpen = menu ? menu.open : ownMenu
  const setMenuOpen = menu ? menu.onOpenChange : setOwnMenu
  const [page, setPage] = useState<Page | null>(null)
  const [from, setFrom] = useState<'menu' | 'options' | null>(null)
  const notesOff = useAllNotesOff(() => {
    if (playback.playing) playback.onPlay()
  })
  const { master } = useSettings(selectSound)
  const open = (next: Page, came: 'menu' | 'options' | null) => {
    setMenuOpen(false)
    setFrom(came)
    setPage(next)
  }
  const back = () => {
    setPage(from === 'options' ? 'options' : null)
    setFrom(null)
    if (from === 'menu') setMenuOpen(true)
  }
  const shut = () => {
    setPage(null)
    setFrom(null)
  }
  const row = (place: PhonePlace) => (
    <Row
      key={place.key}
      icon={place.icon}
      title={place.label}
      value={place.value}
      opens={place.page !== undefined || place.opens === true}
      tone={place.destructive ? 'danger' : 'default'}
      onClick={() => {
        if (place.page !== undefined) return open(`place:${place.key}`, 'menu')
        setMenuOpen(false)
        place.onSelect?.()
      }}
    />
  )
  const all = [...places, ...songRows, ...moreRows]
  const placeOpen = page?.startsWith('place:')
    ? all.find((place) => `place:${place.key}` === page)
    : undefined
  const exportItems = fileActs.find((act) => 'items' in act)
  const titles: Readonly<Record<OwnPage, string>> = {
    view: t('rail.view'),
    options: t('common:playbackOptions'),
    audio: t('rail.audio'),
    keys: t('common:pianoKeys'),
    transpose: t('playerBar.transpose'),
    midi: t('common:midi.label'),
    export: t('songs:export.title'),
  }
  const body = (): ReactNode => {
    if (placeOpen) return placeOpen.page
    switch (page) {
      case 'view':
        return view
      case 'audio':
        return audio
      case 'options':
        return (
          <>
            <Group label={titles.options}>
              <SpeedRow playback={playback} />
              {practice.map((choice) =>
                choice.options.length > SIDE_BY_SIDE ? (
                  <ChoiceRow key={choice.key} choice={choice} />
                ) : (
                  <Choice
                    field="under"
                    key={choice.key}
                    label={choice.label}
                    info={choice.info}
                    value={chosenOf(choice)?.value ?? null}
                    options={choice.options}
                    onChange={pickOf(choice)}
                  />
                ),
              )}
              <Row
                as="switch"
                title={t('playerBar.metronome')}
                checked={playback.click}
                onCheckedChange={playback.onClick}
              />
              <CountInRow />
              <FeelRows />
              <BalanceRow />
              <RepeatsRow />
              <RepeatsAfterJumpRow />
              <FinalGapRow />
              <LowCpuRow />
              <NotesOffRow onRun={notesOff} />
            </Group>
            {audio ? (
              <Group label={titles.audio}>
                <Row
                  opens
                  icon={Volume2}
                  title={t('rail.audio')}
                  value={`${master}%`}
                  onClick={() => open('audio', 'options')}
                />
              </Group>
            ) : null}
          </>
        )
      case 'keys':
        return <PianoKeysSettings shown={keysShown} onShown={onKeysShown} />
      case 'transpose':
        return transpose ? (
          <Group label={titles.transpose}>
            <TransposeRows transpose={transpose} />
          </Group>
        ) : null
      case 'midi':
        return (
          <MidiSettingsRows
            withoutKeyboard={
              microphone ? <MicrophoneRow microphone={microphone} surface="sheet" /> : null
            }
            sound
            withKeyboard={
              record ? (
                <RecordRow
                  record={{
                    on: record.on,
                    onToggle: () => {
                      shut()
                      record.onToggle()
                    },
                    onRecall: () => {
                      shut()
                      record.onRecall()
                    },
                  }}
                />
              ) : null
            }
          />
        )
      case 'export':
        return exportItems && 'items' in exportItems ? (
          <Group label={titles.export}>
            {exportItems.items.map((item) => (
              <Row
                key={item.key}
                title={item.label}
                onClick={() => {
                  shut()
                  item.onSelect()
                }}
              />
            ))}
          </Group>
        ) : null
      default:
        return null
    }
  }
  const pageTitle = placeOpen ? placeOpen.label : page && isOwn(page) ? titles[page] : ''
  const drawn = page !== null && DRAWN.has(page)
  return (
    <>
      <PlayerBar label={title} form="phone">
        <PlayerBarButton
          icon={ViewIcon}
          label={t('rail.view')}
          on={page === 'view'}
          aria-haspopup="dialog"
          aria-expanded={page === 'view'}
          onClick={() => open('view', null)}
        />
        <PlayerTransport
          playback={{ ...playback, playLabel: t(playWord(playback)) }}
          options={
            <PlayerBarButton
              icon={Volume2}
              label={t('common:playbackOptions')}
              on={page === 'options' || from === 'options'}
              aria-haspopup="dialog"
              aria-expanded={page === 'options' || from === 'options'}
              onClick={() => open('options', null)}
            />
          }
        />
        <PlayerBarButton
          icon={KeysIcon}
          label={t('common:pianoKeys')}
          on={page === 'keys' || keysShown !== 'off'}
          end
          aria-haspopup="dialog"
          aria-expanded={page === 'keys'}
          onClick={() => open('keys', null)}
        />
        <PhoneMenuPanel
          open={menuOpen}
          onOpenChange={setMenuOpen}
          title={title}
          trigger={
            <PlayerBarButton
              icon={Menu}
              label={t('common:menu')}
              on={menuOpen}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
            />
          }
        >
          {saveState ? (
            <p className="-mt-1 px-3 text-center text-footnote text-muted-foreground">
              {saveState}
            </p>
          ) : null}
          {onEdit || mode === 'edit' ? (
            <PhoneModes
              mode={mode}
              waiting={waiting}
              onPractice={() => {
                setMenuOpen(false)
                onPractice()
              }}
              onEdit={
                onEdit &&
                (() => {
                  setMenuOpen(false)
                  onEdit()
                })
              }
            />
          ) : null}
          <div className="flex flex-col">
            {places.map(row)}
            {transpose ? (
              <Row
                opens
                icon={ArrowUpDown}
                title={t('playerBar.transpose')}
                value={keyName(transpose.landing)}
                onClick={() => open('transpose', 'menu')}
              />
            ) : null}
            <Row
              opens
              icon={Cable}
              title={t('common:midi.label')}
              value={midi}
              onClick={() => open('midi', 'menu')}
            />
            {songRows.map(row)}
            {moreRows.map(row)}
          </div>
          <PhoneMenuRule />
          <div className="flex flex-col">
            {fileActs.map((act) => (
              <Row
                key={act.key}
                icon={fileIcon(act.key)}
                title={act.label}
                opens={'items' in act}
                onClick={() => {
                  if ('items' in act) return open('export', 'menu')
                  setMenuOpen(false)
                  act.onSelect()
                }}
              />
            ))}
          </div>
          {lastRows
            .filter((group) => group.length > 0)
            .map((group) => (
              <Fragment key={group[0]?.key}>
                <PhoneMenuRule />
                <div className="flex flex-col">{group.map(row)}</div>
              </Fragment>
            ))}
        </PhoneMenuPanel>
      </PlayerBar>
      <PhonePage open={page !== null && !drawn} title={pageTitle} onBack={back}>
        {drawn ? null : body()}
      </PhonePage>
      <Sheet open={drawn} onOpenChange={(next) => (next ? null : shut())}>
        <SheetContent
          title={pageTitle}
          back={from === 'options' ? <BackButton onClick={back} /> : undefined}
        >
          {drawn ? body() : null}
        </SheetContent>
      </Sheet>
    </>
  )
}

function PhoneModes(props: Parameters<typeof useModeTabs>[0]) {
  const { label, tabs } = useModeTabs(props)
  return (
    <div className="px-1 pb-1">
      <Tabs.List aria-label={label} className="flex gap-0.5 rounded-control bg-muted p-0.5">
        {tabs.map(({ which, icon: Icon, label: name, chosen, reason, onClick }) => (
          <Tabs.Tab
            key={which}
            value={which}
            title={reason}
            disabled={reason !== undefined}
            onClick={onClick}
            className={cn(
              'flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-inner text-subhead text-foreground large-text:min-w-0 large-text:gap-1 large-text:text-[4.5vw] aria-disabled:cursor-default aria-disabled:opacity-50',
              chosen ? 'bg-card font-semibold elevation-thumb' : 'font-medium',
            )}
          >
            <Icon aria-hidden className="size-5" strokeWidth={2} />
            {name}
          </Tabs.Tab>
        ))}
      </Tabs.List>
    </div>
  )
}
