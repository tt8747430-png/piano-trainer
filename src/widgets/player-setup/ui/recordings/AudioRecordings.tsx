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
import { Group, Row, say, sayUndo, Dialog, Field, ActionMenu } from '@piano/ui'
import { SyncDialog } from './SyncDialog'

const nameOfFile = (file: File): string =>
  file.name.replace(/\.[^.]+$/, '').slice(0, RECORDING_NAME_MAX)

function RenameDialog({
  name,
  onSave,
  onClose,
}: {
  name: string
  onSave: (name: string) => void
  onClose: () => void
}) {
  const { t } = useTranslation(['player', 'common'])
  const [typed, setTyped] = useState(name)
  const missing =
    typed.trim() === ''
      ? t('common:notYet.name')
      : typed === name
        ? t('common:notYet.change')
        : undefined
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={t('audio.recordings.rename')}
      submit={{
        label: t('audio.recordings.save'),
        reason: missing,
        onSubmit: () => {
          onSave(typed)
          onClose()
        },
      }}
    >
      <Field
        label={t('audio.recordings.name')}
        value={typed}
        onChange={setTyped}
        maxLength={RECORDING_NAME_MAX}
        autoFocus
      />
    </Dialog>
  )
}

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
  const [open, setOpen] = useState<{
    readonly kind: 'sync' | 'rename'
    readonly recording: Recording
  } | null>(null)
  const edit = (change: (song: SongRecordings) => SongRecordings) =>
    editRecordings(store, songId, change)
  const played = playedOf(piece, song)
  const nameOf = ({ name }: Recording) => name ?? t('audio.recordings.untitled')
  const add = async (file: File) => {
    if (!(await waveformOf(await file.arrayBuffer()))) {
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
    setOpen({ kind: 'sync', recording })
  }
  const picker = useFileChooser({
    accept: 'audio/*',
    onChoose: ([file]) => {
      setReading(true)
      void add(file).finally(() => setReading(false))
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
                      onSelect: () => setOpen({ kind: 'sync', recording }),
                    },
                    {
                      key: 'rename',
                      label: t('audio.recordings.rename'),
                      icon: TextCursorInput,
                      onSelect: () => setOpen({ kind: 'rename', recording }),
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
      {open?.kind === 'sync' ? (
        <SyncDialog
          recording={open.recording}
          bars={bars}
          onSave={(sync) => edit((now) => syncedRecording(now, open.recording.id, sync))}
          onClose={() => setOpen(null)}
        />
      ) : null}
      {open?.kind === 'rename' ? (
        <RenameDialog
          name={nameOf(open.recording)}
          onSave={(name) => edit((now) => renamedRecording(now, open.recording.id, name))}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </>
  )
}
