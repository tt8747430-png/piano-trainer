import { PlayerBar } from '@piano/ui/music'
import { Cable, ChevronDown, Clock, Gauge } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  MicrophoneRow,
  MidiSettings,
  PianoBarButton,
  useAllNotesOff,
  type MicrophoneInput,
} from '@/features/playback'
import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { formatDecimal, SONG_RANGES, useKeyName, useLocale } from '@piano/ui/lib'
import { Button, Dialog, Group, Sheet, ViewIcon } from '@piano/ui'
import {
  chosenOf,
  playWord,
  speedShown,
  type PlayerBarChoice,
  type PlayerBarPlayback,
} from '../model/player-bar'
import { PlaybackSettings, TransposeRows, type PlayerBarTranspose } from './PlaybackSettings'
import { RecordRow, type PlayerBarRecord } from './RecordRow'
import { ModeChoice, type ScoreMode } from './ModeChoice'
import { type SongAct, SongMenu, type SongMenuHistory, type SongMenuRows } from './SongMenu'

export type SongPlayerBarForm = 'laptop' | 'tablet' | 'phone'

export type Popped = 'options' | 'transpose' | 'midi' | 'keys' | 'view' | 'audio'

export interface SongPhoneMenu extends SongMenuRows {
  readonly view: ReactNode
  readonly audio?: ReactNode
}

export function SongPlayerBar({
  form,
  title,
  version,
  acts,
  playback,
  practice = [],
  transpose,
  mode,
  onPractice,
  onEdit,
  waiting,
  keysShown,
  onKeysShown,
  history,
  draftStatus,
  record,
  microphone,
  popped,
  tools,
  onPopped,
  phone: { view, audio, ...menuRows },
}: {
  form: SongPlayerBarForm
  title: string
  version?: string | undefined
  acts: readonly SongAct[]
  playback: PlayerBarPlayback
  practice?: readonly PlayerBarChoice[]
  transpose?: PlayerBarTranspose | undefined
  mode: ScoreMode
  onPractice(): void
  onEdit?: (() => void) | undefined
  waiting?: string | undefined
  keysShown: boolean
  onKeysShown: (shown: boolean) => void
  history?: SongMenuHistory | null | undefined
  draftStatus?: ReactNode
  record?: PlayerBarRecord | undefined
  microphone?: MicrophoneInput | undefined
  popped: Popped | null
  tools?: ReactNode
  onPopped: (popped: Popped | null) => void
  phone: SongPhoneMenu
}) {
  const { t } = useTranslation(['player', 'common'])
  const keyName = useKeyName()
  const settings = useSettingsStoreApi()
  const { range } = useSettings(selectScoreView)
  const phone = form !== 'laptop'
  const notesOff = useAllNotesOff(() => {
    if (playback.playing) playback.onPlay()
  })
  const tablet = form === 'tablet'
  const shownSpeed = speedShown(playback.speed)
  const ownSpeed = shownSpeed === 1
  const speed = `${formatDecimal(useLocale(), shownSpeed)}×`
  const practised = practice.find((choice) => choice.key === 'mode')
  const practiceMode = practised && chosenOf(practised)?.label
  const optionsSet = phone || !practiceMode ? speed : `${practiceMode} · ${speed}`
  const pop = (which: Popped) => ({
    open: popped === which,
    onOpenChange: (open: boolean) => onPopped(open ? which : null),
  })
  const shutThen = (then: () => void) => () => {
    onPopped(null)
    then()
  }
  const options = (
    <Sheet
      width="w-96"
      align="start"
      laptop="popover"
      {...pop('options')}
      title={t('common:playbackOptions')}
      button={
        phone && ownSpeed ? (
          <Button icon={Gauge} label={t('common:playbackOptions')} aria-haspopup="dialog" />
        ) : (
          <Button
            label={t('common:pickedValue', {
              value: optionsSet,
              label: t('common:playbackOptions'),
            })}
            title={t('common:playbackOptions')}
            aria-haspopup="dialog"
          >
            {phone ? null : <Gauge aria-hidden />}
            <span className="tabular-nums">
              {phone || !practiceMode ? null : (
                <span className="@max-6xl/bar:hidden">{`${practiceMode} · `}</span>
              )}
              {speed}
            </span>
            {phone ? null : <ChevronDown aria-hidden className="size-4 @max-6xl/bar:hidden" />}
          </Button>
        )
      }
    >
      <PlaybackSettings
        playback={playback}
        practice={practice}
        metronome={phone}
        onNotesOff={notesOff}
        onAudio={phone && audio ? () => onPopped('audio') : undefined}
      />
    </Sheet>
  )
  const transposing = transpose ? (
    <Sheet
      width="w-75"
      align="start"
      laptop="popover"
      {...pop('transpose')}
      title={t('playerBar.transpose')}
      button={
        phone ? undefined : (
          <Button
            label={t('common:pickedValue', {
              value: keyName(transpose.landing),
              label: t('playerBar.transpose'),
            })}
            title={t('playerBar.transpose')}
            aria-haspopup="dialog"
          >
            {keyName(transpose.landing)}
            <ChevronDown aria-hidden className="size-4" />
          </Button>
        )
      }
    >
      <Group label={t('playerBar.transpose')}>
        <TransposeRows transpose={transpose} />
      </Group>
    </Sheet>
  ) : null
  const midi = (
    <Sheet
      width="w-80"
      align="start"
      laptop="popover"
      {...pop('midi')}
      title={t('common:midi.label')}
      button={
        phone ? undefined : (
          <Button icon={Cable} label={t('common:midi.label')} aria-haspopup="dialog" />
        )
      }
    >
      <MidiSettings
        withoutKeyboard={microphone ? <MicrophoneRow microphone={microphone} /> : null}
        withKeyboard={
          record ? (
            <RecordRow
              record={{
                on: record.on,
                onToggle: shutThen(() => record.onToggle()),
                onRecall: shutThen(() => record.onRecall()),
              }}
            />
          ) : null
        }
      />
    </Sheet>
  )
  const keys = (
    <PianoBarButton
      {...pop('keys')}
      shown={keysShown}
      onShown={onKeysShown}
      hands={mode === 'practice'}
      range={
        mode === 'practice'
          ? {
              value: range,
              options: SONG_RANGES.map((each) => ({
                value: each,
                label: t(`pianoSheet.songRanges.${each}`),
              })),
              onChange: (next) => setScoreView(settings, { range: next }),
            }
          : undefined
      }
    />
  )
  const modes =
    onEdit || mode === 'edit' ? (
      <div className="shrink-0">
        <ModeChoice
          mode={mode}
          onPractice={onPractice}
          onEdit={onEdit}
          waiting={waiting}
          className="bg-inverse-foreground/12 [--foreground:var(--inverse-foreground)] @max-[50rem]/bar:[&_svg]:hidden"
        />
      </div>
    ) : null
  const transport = { ...playback, playLabel: t(playWord(playback)) }
  if (phone)
    return (
      <>
        <PlayerBar
          label={title}
          form="phone"
          song={tablet ? { title, detail: version } : undefined}
          before={
            <>
              <Button
                icon={ViewIcon}
                label={t('rail.view')}
                aria-haspopup="dialog"
                aria-expanded={popped === 'view'}
                onClick={() => onPopped('view')}
              />
              {keys}
            </>
          }
          transport={{ playback: transport, options }}
          tools={tools}
        >
          {tablet ? modes : null}
          <SongMenu
            title={title}
            rows={{ ...menuRows, saveState: draftStatus ?? menuRows.saveState }}
            acts={acts}
            history={history}
            transpose={transpose}
            modes={tablet ? undefined : { mode, waiting, onPractice, onEdit }}
            onSheet={onPopped}
          />
        </PlayerBar>
        {transposing}
        {midi}
        <Dialog {...pop('view')} title={t('rail.view')}>
          {view}
        </Dialog>
        <Sheet
          {...pop('audio')}
          title={t('rail.audio')}
          back={{
            onClick: () => onPopped('options'),
          }}
        >
          {audio}
        </Sheet>
        {history?.layer}
      </>
    )
  return (
    <PlayerBar
      label={title}
      form="laptop"
      song={{
        title,
        detail: version,
        menu: { label: t('playerBar.menu', { name: title }), actions: acts },
      }}
      transport={{
        playback: transport,
        options,
        metronome: {
          on: playback.click,
          label: t('playerBar.metronome'),
          onToggle: () => playback.onClick(!playback.click),
        },
        more: (
          <>
            {transposing}
            {midi}
          </>
        ),
      }}
    >
      {modes}
      <span className="flex-1" />
      {draftStatus ? (
        <span className="flex min-w-0 px-2 [--destructive-text:var(--inverse-foreground)] [--muted-foreground:var(--inverse-muted)] @max-6xl/bar:shrink-0 @max-6xl/bar:[&_svg+span]:sr-only">
          {draftStatus}
        </span>
      ) : null}
      {history ? (
        <>
          <Button
            icon={Clock}
            label={history.held ? t('history.openHeld') : t('history.open', { when: history.when })}
            onClick={() => history.open()}
          >
            <span className="max-xl:hidden">
              {history.held ? t('history.held') : t('history.saved', { when: history.when })}
            </span>
          </Button>
          {history.layer}
        </>
      ) : null}
      {keys}
    </PlayerBar>
  )
}
