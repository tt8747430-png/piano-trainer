import {
  PlayerBar,
  PlayerModeTabs,
  ViewIcon,
  type PlayerBarForm,
  type ScoreMode,
} from '@piano/ui/music'
import { Cable, ChevronDown, Clock, Volume2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  MicrophoneRow,
  MidiSettings,
  PianoBarButton,
  type MicrophoneInput,
} from '@/features/playback'
import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { LAPTOP, SONG_RANGES, useKeyName, useMediaQuery } from '@piano/ui/lib'
import {
  Button,
  Dialog,
  Group,
  Sheet,
  SheetContent,
  SheetTrigger,
  type MenuItem,
} from '@piano/ui'
import { playWord, type PlayerBarChoice, type PlayerBarPlayback } from '../model/player-bar'
import { PlaybackSettings, TransposeRows, type PlayerBarTranspose } from './PlaybackSettings'
import { RecordRow, type PlayerBarRecord } from './RecordRow'
import { SongMenu, type SongMenuHistory, type SongMenuRows } from './SongMenu'

export type Popped = 'options' | 'transpose' | 'midi' | 'keys'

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
  record,
  microphone,
  popped,
  onPopped,
  phone: { view, audio, ...menuRows },
}: {
  form: PlayerBarForm
  title: string
  version?: string | undefined
  acts: readonly MenuItem[]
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
  record?: PlayerBarRecord | undefined
  microphone?: MicrophoneInput | undefined
  popped: Popped | null
  onPopped: (popped: Popped | null) => void
  phone: SongPhoneMenu
}) {
  const { t } = useTranslation(['player', 'common'])
  const keyName = useKeyName()
  const settings = useSettingsStoreApi()
  const { range } = useSettings(selectScoreView)
  const surface = useMediaQuery(LAPTOP) ? 'band' : 'sheet'
  const [page, setPage] = useState<'view' | 'audio' | null>(null)
  const phone = form === 'phone'
  const pop = (which: Popped) => ({
    open: popped === which,
    onOpenChange: (open: boolean) => onPopped(open ? which : null),
  })
  const shutThen = (then: () => void) => () => {
    onPopped(null)
    then()
  }
  const group = surface === 'band' ? 'band' : 'card'
  const options = (
    <Sheet width="w-80" align="start" laptop="popover" {...pop('options')}>
      <SheetTrigger
        render={
          <Button icon={Volume2} label={t('common:playbackOptions')} aria-haspopup="dialog" />
        }
      />
      <SheetContent title={t('common:playbackOptions')}>
        <PlaybackSettings
          playback={playback}
          practice={practice}
          surface={group}
          metronome={phone}
          onAudio={phone && audio ? shutThen(() => setPage('audio')) : undefined}
        />
      </SheetContent>
    </Sheet>
  )
  const transposing = transpose ? (
    <Sheet width="w-75" align="start" laptop="popover" {...pop('transpose')}>
      {phone ? null : (
        <SheetTrigger
          render={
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
          }
        />
      )}
      <SheetContent title={t('playerBar.transpose')}>
        <Group surface={group} label={t('playerBar.transpose')}>
          <TransposeRows transpose={transpose} />
        </Group>
      </SheetContent>
    </Sheet>
  ) : null
  const midi = (
    <Sheet width="w-80" align="start" laptop="popover" {...pop('midi')}>
      {phone ? null : (
        <SheetTrigger
          render={<Button icon={Cable} label={t('common:midi.label')} aria-haspopup="dialog" />}
        />
      )}
      <SheetContent title={t('common:midi.label')}>
        <MidiSettings
          withoutKeyboard={
            microphone ? <MicrophoneRow microphone={microphone} surface={surface} /> : null
          }
          surface={surface}
          sound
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
      </SheetContent>
    </Sheet>
  )
  const keys = (
    <PianoBarButton
      {...pop('keys')}
      className={phone ? 'min-[27.5rem]:ms-auto' : undefined}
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
  const transport = { ...playback, playLabel: t(playWord(playback)) }
  if (phone)
    return (
      <>
        <PlayerBar
          label={title}
          form="phone"
          before={
            <Button
              icon={ViewIcon}
              label={t('rail.view')}
              aria-haspopup="dialog"
              aria-expanded={page === 'view'}
              onClick={() => setPage('view')}
            />
          }
          transport={{ playback: transport, options }}
        >
          {keys}
          <SongMenu
            title={title}
            rows={menuRows}
            acts={acts}
            history={history}
            transpose={transpose}
            modes={{ mode, waiting, onPractice, onEdit }}
            onSheet={onPopped}
          />
        </PlayerBar>
        {transposing}
        {midi}
        <Dialog
          phone="page"
          open={page === 'view'}
          onOpenChange={(next) => setPage(next ? 'view' : null)}
          title={t('rail.view')}
        >
          {view}
        </Dialog>
        <Sheet open={page === 'audio'} onOpenChange={(next) => setPage(next ? 'audio' : null)}>
          <SheetContent
            title={t('rail.audio')}
            back={{
              onClick: () => {
                setPage(null)
                onPopped('options')
              },
            }}
          >
            {audio}
          </SheetContent>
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
        menuLabel: t('playerBar.menu', { name: title }),
        actions: acts,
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
      {onEdit || mode === 'edit' ? (
        <PlayerModeTabs mode={mode} onPractice={onPractice} onEdit={onEdit} waiting={waiting} />
      ) : null}
      <span className="flex-1" />
      {history ? (
        <>
          <Button
            icon={Clock}
            label={t('history.open', { when: history.when })}
            onClick={() => history.open()}
          >
            <span className="max-xl:hidden">{t('history.saved', { when: history.when })}</span>
          </Button>
          {history.layer}
        </>
      ) : null}
      {keys}
    </PlayerBar>
  )
}
