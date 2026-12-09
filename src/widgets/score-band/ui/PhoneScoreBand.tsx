import {
  ArrowDownToLine,
  ArrowUpDown,
  Cable,
  Gauge,
  Link,
  Music,
  Pencil,
  Printer,
  Volume2,
  type LucideIcon,
} from 'lucide-react'
import { Fragment, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectSound, useSettings } from '@/entities/settings'
import { MidiKeyboardRows, useMidiSummary } from '@/features/connect-midi'
import { PianoKeysChoices, type PianoKeysShown } from '@/features/live-keyboard'
import { cn } from '@/shared/lib'
import {
  CheckedRows,
  GroupAction,
  GroupRows,
  KeysIcon,
  MetronomeIcon,
  PHONE_MENU_RULE,
  PhoneBand,
  PhoneBandButton,
  PhoneMenuButton,
  PhoneMenuPanel,
  PhoneMenuRow,
  PhonePage,
  PhonePageLinks,
  PhoneTransport,
  type MenuItem,
  ViewIcon,
} from '@/shared/ui'
import {
  chosenOf,
  pickOf,
  SpeedRow,
  TransposeRows,
  useMetronome,
  type BandChoice,
  type BandPlayback,
  type BandTranspose,
  type Metronome,
} from './ScoreBand'
import { RecordRow, type BandRecord } from './RecordRow'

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

type OwnPage =
  'view' | 'options' | 'audio' | 'metronome' | 'speed' | 'keys' | 'transpose' | 'midi' | 'export'
type Page = OwnPage | `place:${string}` | `choice:${string}`
const isOwn = (page: Page): page is OwnPage =>
  !page.startsWith('place:') && !page.startsWith('choice:')

const METRONOMES: readonly Metronome[] = ['countIn', 'on', 'off']
const SPEEDS = ['0.5', '0.75', '1'] as const

export function PhoneScoreBand({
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
}: {
  title: string
  saveState?: ReactNode
  playback: BandPlayback
  practice?: readonly BandChoice[]
  audio?: ReactNode
  transpose?: BandTranspose | undefined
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
  record?: BandRecord | undefined
}) {
  const { t } = useTranslation(['player', 'common', 'songs'])
  const midi = useMidiSummary()
  const [ownMenu, setOwnMenu] = useState(false)
  const menuOpen = menu ? menu.open : ownMenu
  const setMenuOpen = menu ? menu.onOpenChange : setOwnMenu
  const [page, setPage] = useState<Page | null>(null)
  const [from, setFrom] = useState<'menu' | 'options' | null>(null)
  const { metronome, setMetronome } = useMetronome(playback)
  const { master } = useSettings(selectSound)
  const speed = Math.round(playback.speed * 10) / 10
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
    <PhoneMenuRow
      key={place.key}
      icon={place.icon}
      label={place.label}
      value={place.value}
      opens={place.page !== undefined || place.opens === true}
      destructive={place.destructive}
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
  const choiceOpen = page?.startsWith('choice:')
    ? practice.find((choice) => `choice:${choice.key}` === page)
    : undefined
  const exportItems = fileActs.find((act) => 'items' in act)
  const titles: Readonly<Record<OwnPage, string>> = {
    view: t('rail.view'),
    options: t('common:playbackOptions'),
    audio: t('rail.audio'),
    metronome: t('band.metronomeRow'),
    speed: t('band.speed'),
    keys: t('common:pianoKeys'),
    transpose: t('band.transpose'),
    midi: t('common:midi.label'),
    export: t('songs:export.title'),
  }
  const body = (): ReactNode => {
    if (placeOpen) return placeOpen.page
    if (choiceOpen)
      return (
        <CheckedRows
          label={choiceOpen.label}
          value={chosenOf(choiceOpen)?.value ?? ''}
          options={choiceOpen.options}
          onChange={pickOf(choiceOpen)}
        />
      )
    switch (page) {
      case 'view':
        return view
      case 'audio':
        return audio
      case 'options':
        return (
          <PhonePageLinks label={titles.options}>
            {audio ? (
              <PhoneMenuRow
                inCard
                icon={Volume2}
                label={t('rail.audio')}
                value={`${master}%`}
                onClick={() => open('audio', 'options')}
              />
            ) : null}
            <PhoneMenuRow
              inCard
              icon={MetronomeIcon}
              label={titles.metronome}
              value={t(`band.metronomeIs.${metronome}`)}
              onClick={() => open('metronome', 'options')}
            />
            <PhoneMenuRow
              inCard
              icon={Gauge}
              label={titles.speed}
              value={`${speed.toFixed(1)}×`}
              onClick={() => open('speed', 'options')}
            />
            {practice.map((choice) => (
              <PhoneMenuRow
                key={choice.key}
                inCard
                icon={choice.icon}
                label={choice.label}
                value={chosenOf(choice)?.label}
                onClick={() => open(`choice:${choice.key}`, 'options')}
              />
            ))}
          </PhonePageLinks>
        )
      case 'metronome':
        return (
          <CheckedRows<Metronome>
            label={titles.metronome}
            value={metronome}
            options={METRONOMES.map((each) => ({
              value: each,
              label: t(`band.metronomeIs.${each}`),
            }))}
            onChange={setMetronome}
          />
        )
      case 'speed':
        return (
          <>
            <GroupRows surface="sheet" label={titles.speed}>
              <SpeedRow playback={playback} label={t('band.speedShort')} />
            </GroupRows>
            <CheckedRows
              label={titles.speed}
              value={SPEEDS.find((each) => Math.abs(Number(each) - playback.speed) < 0.01) ?? ''}
              options={SPEEDS.map((each) => ({
                value: each,
                label: `${Number(each) === 1 ? '1.0' : each}×`,
              }))}
              onChange={(each) => playback.onSpeed(Number(each))}
            />
          </>
        )
      case 'keys':
        return <PianoKeysChoices shown={keysShown} onShown={onKeysShown} />
      case 'transpose':
        return transpose ? (
          <GroupRows surface="sheet" label={titles.transpose}>
            <TransposeRows transpose={transpose} />
          </GroupRows>
        ) : null
      case 'midi':
        return (
          <MidiKeyboardRows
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
                  }}
                />
              ) : null
            }
          />
        )
      case 'export':
        return exportItems && 'items' in exportItems ? (
          <GroupRows surface="sheet" label={titles.export}>
            {exportItems.items.map((item) => (
              <GroupAction
                key={item.key}
                tone="ink"
                label={item.label}
                onClick={() => {
                  shut()
                  item.onSelect()
                }}
              />
            ))}
          </GroupRows>
        ) : null
      default:
        return null
    }
  }
  const pageTitle = placeOpen
    ? placeOpen.label
    : choiceOpen
      ? choiceOpen.label
      : page && isOwn(page)
        ? titles[page]
        : ''
  return (
    <>
      <PhoneBand label={title}>
        <PhoneBandButton
          label={t('rail.view')}
          on={page === 'view'}
          aria-haspopup="dialog"
          aria-expanded={page === 'view'}
          onClick={() => open('view', null)}
        >
          <ViewIcon aria-hidden className="size-6" strokeWidth={2} />
        </PhoneBandButton>
        <PhoneTransport
          playing={playback.playing}
          playLabel={t(playback.playing ? 'band.pause' : 'band.play')}
          onStart={playback.onStart}
          onPlay={playback.onPlay}
          loop={playback.loop}
          loopLabel={playback.loopLabel}
          onLoop={playback.onLoop}
          optionsOpen={page === 'options' || from === 'options'}
          onOptions={() => open('options', null)}
        />
        <PhoneBandButton
          label={t('common:pianoKeys')}
          on={page === 'keys' || keysShown !== 'off'}
          end
          aria-haspopup="dialog"
          aria-expanded={page === 'keys'}
          onClick={() => open('keys', null)}
        >
          <KeysIcon aria-hidden className="size-6" />
        </PhoneBandButton>
        <PhoneMenuPanel
          open={menuOpen}
          onOpenChange={setMenuOpen}
          title={title}
          trigger={<PhoneMenuButton open={menuOpen} />}
        >
          {saveState ? (
            <p className="-mt-1 px-3 text-center text-[0.8125rem] text-muted-foreground">
              {saveState}
            </p>
          ) : null}
          {onEdit ? (
            <PhoneModes
              mode={mode}
              waiting={waiting}
              onPractice={() => {
                setMenuOpen(false)
                onPractice()
              }}
              onEdit={() => {
                setMenuOpen(false)
                onEdit()
              }}
            />
          ) : null}
          <div className="flex flex-col">
            {places.map(row)}
            {transpose ? (
              <PhoneMenuRow
                icon={ArrowUpDown}
                label={t('band.transpose')}
                value={transpose.key}
                onClick={() => open('transpose', 'menu')}
              />
            ) : null}
            <PhoneMenuRow
              icon={Cable}
              label={t('common:midi.label')}
              value={midi}
              onClick={() => open('midi', 'menu')}
            />
            {songRows.map(row)}
            {moreRows.map(row)}
          </div>
          {PHONE_MENU_RULE}
          <div className="flex flex-col">
            {fileActs.map((act) => (
              <PhoneMenuRow
                key={act.key}
                icon={FILE_ICONS[act.key] ?? Link}
                label={act.label}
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
                {PHONE_MENU_RULE}
                <div className="flex flex-col">{group.map(row)}</div>
              </Fragment>
            ))}
        </PhoneMenuPanel>
      </PhoneBand>
      <PhonePage open={page !== null} title={pageTitle} onBack={back}>
        {body()}
      </PhonePage>
    </>
  )
}

const FILE_ICONS: Readonly<Record<string, LucideIcon>> = {
  share: Link,
  export: ArrowDownToLine,
  print: Printer,
}

function PhoneModes({
  mode,
  waiting,
  onPractice,
  onEdit,
}: {
  mode: 'practice' | 'edit'
  waiting?: string | undefined
  onPractice(): void
  onEdit(): void
}) {
  const { t } = useTranslation('common')
  const tab = (which: 'practice' | 'edit', Icon: LucideIcon, label: string, act: () => void) => {
    const chosen = mode === which
    const reason = which === 'practice' && !chosen ? waiting : undefined
    return (
      <button
        type="button"
        role="tab"
        aria-selected={chosen}
        title={reason}
        disabled={reason !== undefined}
        onClick={chosen ? undefined : act}
        className={cn(
          'flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-thumb text-[0.9375rem] text-foreground disabled:cursor-default disabled:opacity-50',
          chosen
            ? 'bg-card font-semibold shadow-[0_1px_2px_rgba(51,41,33,.18),0_0_0_0.5px_rgba(51,41,33,.08)]'
            : 'font-medium',
        )}
      >
        <Icon aria-hidden className="size-5" strokeWidth={2} />
        {label}
      </button>
    )
  }
  return (
    <div className="px-1 pb-1">
      <div
        role="tablist"
        aria-label={t('editMode.label')}
        className="flex gap-0.5 rounded-control bg-muted p-0.5"
      >
        {tab('practice', Music, t('editMode.practice'), onPractice)}
        {tab('edit', Pencil, t('editMode.editing'), onEdit)}
      </div>
    </div>
  )
}
