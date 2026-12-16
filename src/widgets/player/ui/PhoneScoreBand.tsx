import {
  ArrowDownToLine,
  ArrowUpDown,
  Cable,
  Link,
  Printer,
  Volume2,
  type LucideIcon,
} from 'lucide-react'
import { Fragment, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useAllNotesOff,
  MidiKeyboardRows,
  useMidiSummary,
  PianoKeysChoices,
  type PianoKeysShown,
} from '@/features/playback'
import { selectSound, useSettings } from '@/entities/settings'
import { cn, useTabList } from '@/shared/lib'
import {
  BackButton,
  GroupAction,
  GroupRows,
  GroupSegmented,
  KeysIcon,
  PhoneMenuRule,
  PhoneBand,
  PhoneBandButton,
  PhoneMenuButton,
  PhoneMenuPanel,
  PhoneMenuRow,
  PhonePage,
  PhonePageLinks,
  PhoneTransport,
  Sheet,
  SheetContent,
  type MenuItem,
  ViewIcon,
  MODE_PANEL,
  useModeTabs,
} from '@/shared/ui'
import { chosenOf, pickOf, type BandChoice, type BandPlayback, type Metronome } from '../model/band'
import { useMetronome } from '../model/use-metronome'
import {
  FeelRows,
  BalanceRow,
  RepeatsAfterJumpRow,
  FinalGapRow,
  LowCpuRow,
  NotesOffRow,
  RepeatsRow,
  SpeedRow,
  TransposeRows,
  type BandTranspose,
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

type OwnPage = 'view' | 'options' | 'audio' | 'keys' | 'transpose' | 'midi' | 'export'
type Page = OwnPage | `place:${string}`
const isOwn = (page: Page): page is OwnPage => !page.startsWith('place:')
const DRAWN: ReadonlySet<Page> = new Set<Page>(['options', 'audio', 'keys', 'transpose', 'midi'])

const METRONOMES: readonly Metronome[] = ['countIn', 'on', 'off']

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
  const exportItems = fileActs.find((act) => 'items' in act)
  const titles: Readonly<Record<OwnPage, string>> = {
    view: t('rail.view'),
    options: t('common:playbackOptions'),
    audio: t('rail.audio'),
    keys: t('common:pianoKeys'),
    transpose: t('band.transpose'),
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
            <GroupRows surface="sheet" label={titles.options}>
              <SpeedRow playback={playback} />
              {practice.map((choice) => (
                <GroupSegmented
                  key={choice.key}
                  label={choice.label}
                  value={chosenOf(choice)?.value ?? null}
                  options={choice.options}
                  onChange={pickOf(choice)}
                />
              ))}
              <GroupSegmented<Metronome>
                label={t('band.metronomeRow')}
                value={metronome}
                options={METRONOMES.map((each) => ({
                  value: each,
                  label: t(`band.metronomeIs.${each}`),
                }))}
                onChange={setMetronome}
              />
              <FeelRows />
              <BalanceRow />
              <RepeatsRow />
              <RepeatsAfterJumpRow />
              <FinalGapRow />
              <LowCpuRow />
              <NotesOffRow onRun={notesOff} />
            </GroupRows>
            {audio ? (
              <PhonePageLinks label={titles.audio}>
                <PhoneMenuRow
                  inCard
                  icon={Volume2}
                  label={t('rail.audio')}
                  value={`${master}%`}
                  onClick={() => open('audio', 'options')}
                />
              </PhonePageLinks>
            ) : null}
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
  const pageTitle = placeOpen ? placeOpen.label : page && isOwn(page) ? titles[page] : ''
  const drawn = page !== null && DRAWN.has(page)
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
          <PhoneMenuRule />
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
                <PhoneMenuRule />
                <div className="flex flex-col">{group.map(row)}</div>
              </Fragment>
            ))}
        </PhoneMenuPanel>
      </PhoneBand>
      <PhonePage open={page !== null && !drawn} title={pageTitle} onBack={back}>
        {drawn ? null : body()}
      </PhonePage>
      <Sheet open={drawn} onOpenChange={(next) => (next ? null : shut())}>
        <SheetContent
          title={pageTitle}
          dismiss="none"
          back={from === 'options' ? <BackButton onClick={back} /> : undefined}
        >
          {drawn ? body() : null}
        </SheetContent>
      </Sheet>
    </>
  )
}

const FILE_ICONS: Readonly<Record<string, LucideIcon>> = {
  share: Link,
  export: ArrowDownToLine,
  print: Printer,
}

function PhoneModes(props: Parameters<typeof useModeTabs>[0]) {
  const { label, tabs } = useModeTabs(props)
  const list = useRef<HTMLDivElement>(null)
  const keys = useTabList(list)
  return (
    <div className="px-1 pb-1">
      <div
        ref={list}
        role="tablist"
        aria-label={label}
        onKeyDown={keys}
        className="flex gap-0.5 rounded-control bg-muted p-0.5"
      >
        {tabs.map(({ which, icon: Icon, label: name, chosen, reason, onClick }) => (
          <button
            key={which}
            type="button"
            role="tab"
            aria-selected={chosen}
            {...(chosen ? { 'aria-controls': MODE_PANEL } : {})}
            title={reason}
            aria-disabled={reason !== undefined || undefined}
            onClick={onClick}
            className={cn(
              'flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-thumb text-subhead text-foreground aria-disabled:cursor-default aria-disabled:opacity-50',
              chosen ? 'bg-card font-semibold elevation-thumb' : 'font-medium',
            )}
          >
            <Icon aria-hidden className="size-5" strokeWidth={2} />
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}
