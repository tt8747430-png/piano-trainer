import { AudioLines, Check, Plus, Trash2, TextCursorInput } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  allRecordings,
  chosenRecording,
  editRecordings,
  playedOf,
  RECORDING_NAME_MAX,
  recordingsOfSong,
  renamedRecording,
  syncedRecording,
  UNSYNCED,
  useRecordings,
  useRecordingsStoreApi,
  withoutRecording,
  withRecording,
  type Recorded,
  type SongRecordings,
} from '@/entities/recording'
import { deviceRecording, keepRecordingFile, waveformOf } from '@/shared/api/audio'
import type { Recording } from '@/shared/lib/schedule'
import { useFileChooser } from '@piano/ui/lib'
import { Group, Row, say, sayUndo, askName, ActionMenu } from '@piano/ui'
import { SyncDialog } from './SyncDialog'

const nameOfFile = (file: File): string =>
  file.name.replace(/\.[^.]+$/, '').slice(0, RECORDING_NAME_MAX)

export function AudioRecordings({
  songId,
  piece,
  bars,
}: {
  songId: string
  piece: Recorded
  bars: readonly number[]
}) {
  const { t } = useTranslation('player')
  const store = useRecordingsStoreApi()
  const song = useRecordings((state) => recordingsOfSong(state, songId))
  const [reading, setReading] = useState(false)
  const [syncing, setSyncing] = useState<Recording | null>(null)
  const edit = (change: (song: SongRecordings) => SongRecordings) =>
    editRecordings(store, songId, change)
  const played = playedOf(piece, song)
  const nameOf = ({ name }: Recording) => name ?? t('audio.recordings.untitled')
  const add = async (file: File) => {
    const bytes = await file.arrayBuffer().catch(() => null)
    if (!bytes || !(await waveformOf(bytes))) {
      say(t('audio.recordings.unreadable'))
      return
    }
    const id = crypto.randomUUID()
    try {
      await keepRecordingFile(id, file)
    } catch {
      say(t('audio.recordings.full'))
      return
    }
    const recording = { id, name: nameOfFile(file), src: deviceRecording(id), sync: UNSYNCED }
    edit((now) => withRecording(now, recording))
    setSyncing(recording)
  }
  const picker = useFileChooser({
    accept: 'audio/*',
    onChoose: ([file]) => {
      setReading(true)
      void add(file).finally(() => setReading(false))
    },
  })
  const rename = (recording: Recording) =>
    askName({
      title: t('audio.recordings.rename'),
      label: t('audio.recordings.name'),
      action: t('audio.recordings.save'),
      maxLength: RECORDING_NAME_MAX,
      start: nameOf(recording),
      save: (name) => {
        edit((now) => renamedRecording(now, recording.id, name))
        return null
      },
    })
  const remove = (recording: Recording) => {
    const before = song
    edit((now) => withoutRecording(now, recording.id))
    sayUndo(t('audio.recordings.deleted'), () => edit(() => before), store.subscribe)
  }
  return (
    <>
      <Group>
        {allRecordings(piece, song).map((recording) => (
          <Row
            key={recording.id}
            title={nameOf(recording)}
            current={recording.id === played?.id}
            trailing={
              recording.id === played?.id ? <Check aria-hidden className="size-5" /> : undefined
            }
            onClick={() => edit((now) => chosenRecording(now, recording.id))}
            controls={
              song.added.includes(recording) ? (
                <ActionMenu
                  label={t('audio.recordings.more', { name: nameOf(recording) })}
                  actions={[
                    {
                      key: 'sync',
                      label: t('audio.recordings.sync'),
                      icon: AudioLines,
                      onSelect: () => setSyncing(recording),
                    },
                    {
                      key: 'rename',
                      label: t('audio.recordings.rename'),
                      icon: TextCursorInput,
                      onSelect: () => rename(recording),
                    },
                    {
                      key: 'delete',
                      label: t('audio.recordings.delete'),
                      icon: Trash2,
                      destructive: true,
                      onSelect: () => remove(recording),
                    },
                  ]}
                />
              ) : undefined
            }
          />
        ))}
        <Row
          title={t(reading ? 'audio.recordings.reading' : 'audio.recordings.add')}
          tone="link"
          icon={Plus}
          opens={false}
          disabled={reading}
          onClick={picker.open}
        />
      </Group>
      {picker.input}
      {syncing ? (
        <SyncDialog
          recording={syncing}
          bars={bars}
          onSave={(sync) => edit((now) => syncedRecording(now, syncing.id, sync))}
          onClose={() => setSyncing(null)}
        />
      ) : null}
    </>
  )
}
