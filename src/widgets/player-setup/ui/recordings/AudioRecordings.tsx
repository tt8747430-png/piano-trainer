import { AudioLines, Check, Pencil, Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Piece } from '@/entities/piece'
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
  type SongRecordings,
} from '@/entities/recording'
import { deviceRecording, keepRecordingFile, waveformOf } from '@/shared/api/audio'
import type { Recording } from '@/shared/lib/schedule'
import { DialogField, FormDialog, Group, MoreMenu, Row, say, sayUndo } from '@/shared/ui'
import { SyncDialog } from './SyncDialog'

const NAME_WIDTH = 420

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
  const { t } = useTranslation('player')
  const [typed, setTyped] = useState(name)
  return (
    <FormDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={t('audio.recordings.rename')}
      width={NAME_WIDTH}
      saveLabel={t('audio.recordings.save')}
      onSave={() => {
        onSave(typed)
        onClose()
      }}
    >
      <DialogField
        label={t('audio.recordings.name')}
        value={typed}
        onValue={setTyped}
        maxLength={RECORDING_NAME_MAX}
        autoFocus
      />
    </FormDialog>
  )
}

export function AudioRecordings({
  songId,
  piece,
  bars,
}: {
  songId: string
  piece: Pick<Piece, 'recordings' | 'defaultRecording'>
  bars: readonly number[]
}) {
  const { t } = useTranslation('player')
  const store = useRecordingsStoreApi()
  const song = useRecordings((state) => recordingsOfSong(state, songId))
  const picker = useRef<HTMLInputElement>(null)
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
  const remove = (recording: Recording) => {
    const before = song
    edit((now) => withoutRecording(now, recording.id))
    sayUndo(t('audio.recordings.deleted'), () => edit(() => before))
  }
  return (
    <>
      <Group surface="panel">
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
                <MoreMenu
                  on="row"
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
                      icon: Pencil,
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
          lead={<Plus aria-hidden className="size-5" />}
          opens={false}
          disabled={reading}
          onClick={() => picker.current?.click()}
        />
      </Group>
      <input
        ref={picker}
        type="file"
        accept="audio/*"
        hidden
        tabIndex={-1}
        onChange={(event) => {
          const [file] = event.target.files ?? []
          event.target.value = ''
          if (!file) return
          setReading(true)
          void add(file).finally(() => setReading(false))
        }}
      />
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
