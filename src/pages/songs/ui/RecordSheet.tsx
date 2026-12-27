import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { libraryCatalog, useLibraryStoreApi, type CollectionId } from '@/entities/library'
import { editableSongs, useSongsRepository } from '@/entities/piece'
import {
  RECORDER_COUNT_INS,
  selectRecorder,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import {
  isMidiConnected,
  MidiControl,
  useMidiConnection,
  useMidiDevices,
} from '@/features/playback'
import {
  makeSong,
  PIANO_ONLY,
  START_BARS,
  START_TEMPO,
  setRecorderClick,
  setRecorderCountIn,
} from '@/features/edit-score'
import { moveTo } from '@/features/manage-items'
import { nextName } from '@/shared/lib'
import { C_MAJOR } from '@/shared/lib/music'
import { Group, Choice, MakeSheet, Row, Stepper } from '@piano/ui'
import { UnitNote } from '@/shared/ui'
import { Button } from '@piano/ui/primitives/button'

export function RecordSheet({
  open,
  onOpenChange,
  playlist,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  playlist: CollectionId | null
}) {
  const { t } = useTranslation('songs')
  const { t: common } = useTranslation('common')
  const songs = useSongsRepository()
  const library = useLibraryStoreApi()
  const settings = useSettingsStoreApi()
  const navigate = useNavigate()
  const devices = useMidiDevices()
  const connected = isMidiConnected(useMidiConnection().connection)
  const { click, countIn } = useSettings(selectRecorder)
  const [tempo, setTempo] = useState(START_TEMPO)
  const input = devices.find((device) => device.input)?.name ?? common('midiSettings.devices.away')
  const start = () => {
    const title = nextName(
      t('recording.name'),
      editableSongs(songs).map((song) => song.title),
    )
    const id =
      songs.making &&
      makeSong(songs.making, {
        title,
        key: C_MAJOR,
        meter: '4/4',
        staves: PIANO_ONLY,
        tempo,
        tempoUnit: '4',
        tempoText: null,
        bars: START_BARS,
        timeSymbol: false,
        pickup: 0,
      })
    if (!id) return
    if (playlist)
      moveTo(
        library,
        libraryCatalog(editableSongs(songs)),
        { songs: [id], playlists: [] },
        playlist,
      )
    void navigate({ to: '/edit/$pieceId', params: { pieceId: id }, search: { record: true } })
  }
  return (
    <MakeSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('recording.title')}
      footer={
        <Button size="lg" className="w-full gap-3" disabled={!connected} onClick={start}>
          <span aria-hidden className="size-3.5 rounded-pill bg-destructive" />
          {t('recording.start')}
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <Group>
          <Row
            as="select"
            title={common('midi.label')}
            value={input}
            onClick={() => void navigate({ to: '/settings/connect-piano' })}
          />
        </Group>
        {connected ? null : <MidiControl />}
        <Group>
          <Row
            as="static"
            title={t('making.tempo')}
            control={
              <Stepper
                label={t('making.tempo')}
                value={tempo}
                min={30}
                max={240}
                step={4}
                format={(bpm) => (
                  <>
                    <UnitNote unit="4" /> = {bpm}
                  </>
                )}
                onChange={setTempo}
                decrease={t('making.slower')}
                increase={t('making.faster')}
              />
            }
          />
          <Row
            as="switch"
            title={t('recording.click')}
            checked={click}
            onCheckedChange={(on) => setRecorderClick(settings, on)}
          />
          <Choice
            field="under"
            label={t('recording.countIn')}
            value={countIn}
            options={RECORDER_COUNT_INS.map((bars) => ({
              value: bars,
              label: common(`recorderSettings.countIns.${bars}`),
            }))}
            onChange={(bars) => setRecorderCountIn(settings, bars)}
          />
        </Group>
      </div>
    </MakeSheet>
  )
}
