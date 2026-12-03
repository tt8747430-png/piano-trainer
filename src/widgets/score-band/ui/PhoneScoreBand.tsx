import {
  ArrowDownToLine,
  ArrowUpDown,
  Cable,
  LayoutPanelTop,
  Link,
  Music,
  Pencil,
  Printer,
  type LucideIcon,
} from 'lucide-react'
import { Fragment, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { MidiKeyboardRows, useMidiSummary } from '@/features/connect-midi'
import { PianoKeysChoices, type PianoKeysShown } from '@/features/live-keyboard'
import { cn } from '@/shared/lib'
import {
  Dropdown,
  GroupAction,
  GroupLink,
  GroupRow,
  GroupRows,
  KeysIcon,
  PHONE_MENU_RULE,
  PhoneBand,
  PhoneBandButton,
  PhoneMenuButton,
  PhoneMenuPanel,
  PhoneMenuRow,
  PhonePage,
  PhoneTransport,
  type MenuItem,
} from '@/shared/ui'
import {
  SpeedRow,
  TransposeRows,
  useMetronome,
  type BandPlayback,
  type BandTranspose,
  type Metronome,
} from './ScoreBand'

/** A row of ☰ that is the screen's own: its page (Versions, Instruments, Layout), or an act. */
export interface PhonePlace {
  readonly key: string
  readonly icon: LucideIcon
  readonly label: string
  readonly value?: string | undefined
  /** Its page's body; none where the row acts (`onSelect`). */
  readonly page?: ReactNode
  readonly onSelect?: () => void
  /** The loss (Discard changes), in the warning colour. */
  readonly destructive?: boolean
}

/** The band's own pages, and the screen's by their key. */
type OwnPage = 'view' | 'options' | 'audio' | 'keys' | 'transpose' | 'midi' | 'export'
type Page = OwnPage | `place:${string}`
const isOwn = (page: Page): page is OwnPage => !page.startsWith('place:')

/**
 * The Player's and the editor's header on a phone, one in Practice and Edit (R74, PlayerApp's and
 * Editor's `PHBAND`; Flat's phone header): ←, View (its page: the views, the view's options, Parts),
 * the transport (Go to start, Play, Loop, Playback options), Piano keys, ☰. ☰ drops its panel (the
 * kit's PHMENU): the song's name and its save state, Practice | Edit, then the screen's places
 * (Versions; in Edit Instruments and Layout), Transpose, the screen's song rows (Credits), MIDI
 * keyboard, its more rows (Recordings, Version history), and after a hairline Share link, Export,
 * Print. Each opens its page over the screen (THINGPAGE), Back to ☰ where ☰ opened it; Playback
 * options opens from the transport's speaker: Audio, Metronome, Playback speed, then Practice's rows.
 */
export function PhoneScoreBand({
  title,
  saveState,
  playback,
  practiceRows,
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
}: {
  title: string
  /** Where the song is kept ("Saved on this device"), or where a draft stands, under its name in ☰. */
  saveState?: ReactNode
  playback: BandPlayback
  /** Practice's own rows in Playback options (Mode, Hands), under Playback speed. */
  practiceRows?: ReactNode
  /** Audio's page (Room, Volume), the first row of Playback options. */
  audio?: ReactNode
  transpose?: BandTranspose | undefined
  mode: 'practice' | 'edit'
  onPractice(): void
  onEdit?: (() => void) | undefined
  waiting?: string | undefined
  keysShown: PianoKeysShown
  onKeysShown: (shown: PianoKeysShown) => void
  /** The View page's body: the views, the view's options, Parts. */
  view: ReactNode
  /** ☰'s first rows, the screen's places. */
  places?: readonly PhonePlace[]
  /** ☰'s rows after Transpose (Credits). */
  songRows?: readonly PhonePlace[]
  /** ☰'s rows after MIDI keyboard (Recordings, Version history). */
  moreRows?: readonly PhonePlace[]
  /** The file's acts after a hairline: Share link, Export (its files), Print. */
  fileActs: readonly MenuItem[]
  /** ☰'s last groups, each after a hairline: a draft's Publish… and Publishing history, then its loss. */
  lastRows?: readonly (readonly PhonePlace[])[]
  /** ☰ held by the screen, so a layer it opened (Credits) can open it again on Back. */
  menu?: { readonly open: boolean; readonly onOpenChange: (open: boolean) => void } | undefined
}) {
  const { t } = useTranslation(['player', 'common', 'songs'])
  const midi = useMidiSummary()
  const [ownMenu, setOwnMenu] = useState(false)
  const menuOpen = menu ? menu.open : ownMenu
  const setMenuOpen = menu ? menu.onOpenChange : setOwnMenu
  const [page, setPage] = useState<Page | null>(null)
  // Where Back goes from the page open: ☰ where ☰ opened it, Playback options from Audio.
  const [from, setFrom] = useState<'menu' | 'options' | null>(null)
  const { metronome, setMetronome } = useMetronome(playback)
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
      opens={place.page !== undefined}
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
          <GroupRows surface="sheet" label={titles.options}>
            {audio ? (
              <GroupLink label={t('rail.audio')} onClick={() => open('audio', 'options')} />
            ) : null}
            <GroupRow label={t('band.metronomeRow')}>
              <Dropdown<Metronome>
                quiet
                align="end"
                label={t('band.metronomeRow')}
                value={metronome}
                options={(['countIn', 'on', 'off'] as const).map((each) => ({
                  value: each,
                  label: t(`band.metronomeIs.${each}`),
                }))}
                onChange={setMetronome}
              />
            </GroupRow>
            <SpeedRow playback={playback} />
            {practiceRows}
          </GroupRows>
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
        return <MidiKeyboardRows sound />
      case 'export':
        return exportItems && 'items' in exportItems ? (
          <GroupRows surface="sheet" label={titles.export}>
            {exportItems.items.map((item) => (
              <GroupAction
                key={item.key}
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
          <LayoutPanelTop aria-hidden className="size-6" strokeWidth={2} />
        </PhoneBandButton>
        <PhoneTransport
          playing={playback.playing}
          playLabel={t(playback.playing ? 'band.pause' : 'band.play')}
          onStart={playback.onStart}
          onPlay={playback.onPlay}
          loop={playback.loop}
          loopLabel={playback.loopLabel}
          onLoop={playback.onLoop}
          optionsOpen={page === 'options' || page === 'audio'}
          onOptions={() => open('options', null)}
        />
        <PhoneBandButton
          label={t('common:pianoKeys')}
          on={page === 'keys'}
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
            {songRows.map(row)}
            <PhoneMenuRow
              icon={Cable}
              label={t('common:midi.label')}
              value={midi}
              onClick={() => open('midi', 'menu')}
            />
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
      <PhonePage
        open={page !== null}
        title={pageTitle}
        onBack={back}
        onOpenChange={(next) => (next ? undefined : shut())}
      >
        {body()}
      </PhonePage>
    </>
  )
}

/** The glyph each file act wears in ☰: a link for Share link, a line under Export's arrow, the printer. */
const FILE_ICONS: Readonly<Record<string, LucideIcon>> = {
  share: Link,
  export: ArrowDownToLine,
  print: Printer,
}

/**
 * Practice | Edit at the top of ☰ (the kit's PHMODE; the owner: "not in the header but in the setting or
 * in the menu"): one segmented control the panel's width, each its glyph and word, the current white.
 */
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
          'flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-thumb text-[0.9375rem] text-foreground disabled:cursor-default disabled:opacity-50',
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
