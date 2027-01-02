import { useKeyName } from '@piano/ui/lib'
import { MusicPicker, type WrittenTime } from '@piano/ui/music'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { CollectionId } from '@/entities/library'
import { TITLE_MAX } from '@/entities/piece'
import {
  PIANO_ONLY,
  START_BARS,
  START_TEMPO,
  useCreateBuiltInSong,
  type ScoreStaves,
} from '@/features/edit-score'
import { beatUnit, C_MAJOR, keySignature, type Key } from '@piano/music'
import { Choice, Group, Row, Stepper, Dialog, Field } from '@piano/ui'
import { useOpenNewSong } from '../model/use-open-new-song'
import { TempoRow } from './TempoRow'

const STAVES = [
  { id: 'piano', staves: PIANO_ONLY },
  { id: 'melody', staves: { piano: false, instruments: ['voice'] } },
  { id: 'voicePiano', staves: { piano: true, instruments: ['voice'] } },
] as const satisfies readonly { id: string; staves: ScoreStaves }[]
type StavesId = (typeof STAVES)[number]['id']

const FOUR_FOUR: WrittenTime = { meter: '4/4', symbol: false }

export function NewSongSheet({
  open,
  onOpenChange,
  playlist,
  collection,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  playlist: CollectionId | null
  collection?: string | undefined
}) {
  const { t } = useTranslation(['songs', 'common'])
  const keyName = useKeyName()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [stavesId, setStavesId] = useState<StavesId>('piano')
  const [tempo, setTempo] = useState(START_TEMPO)
  const [bars, setBars] = useState(START_BARS)
  const [key, setKey] = useState<Key>(C_MAJOR)
  const [time, setTime] = useState(FOUR_FOUR)
  const [making, setMaking] = useState(false)
  const [failed, setFailed] = useState(false)
  const openNewSong = useOpenNewSong(playlist)
  const createBuiltIn = useCreateBuiltInSong()
  const { meter } = time
  const named = title.trim() !== ''
  const signature = keySignature(key)
  const staves = STAVES.find((each) => each.id === stavesId)?.staves ?? PIANO_ONLY
  const start = {
    staves,
    tempo,
    tempoUnit: beatUnit(meter),
    tempoText: null,
    bars,
    timeSymbol: time.symbol,
  }
  const makeBuiltIn = async (collection: string) => {
    setMaking(true)
    setFailed(false)
    const made = await createBuiltIn({ title, key, meter, collection, ...start })
    setMaking(false)
    if (!made.ok) return setFailed(true)
    await navigate({ to: '/edit/$pieceId', params: { pieceId: made.value } })
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setFailed(false)
        onOpenChange(next)
      }}
      title={t('making.title')}
      size="large"
      submit={{
        label: t(making ? 'making.making' : 'making.create'),
        reason: named ? undefined : t('common:notYet.name'),
        busy: making,
        error: failed ? t('making.failed') : null,
        onSubmit: () => {
          if (collection) void makeBuiltIn(collection)
          else openNewSong({ title, key, meter, ...start }, false)
        },
      }}
    >
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="flex min-w-0 flex-col gap-4">
          <Field
            holds="name"
            autoFocus
            label={t('making.name')}
            value={title}
            maxLength={TITLE_MAX}
            placeholder={t('making.namePlaceholder')}
            onChange={setTitle}
          />
          <Field label={t('making.staves')}>
            <Choice
              look="tiles"
              label={t('making.staves')}
              value={stavesId}
              options={STAVES.map(({ id }) => ({ value: id, label: t(`making.stavesOf.${id}`) }))}
              onChange={setStavesId}
              columns={3}
              className="narrow-phone:grid-cols-1"
              tile={({ value: id }) => (
                <span className="flex min-h-16 narrow-phone:min-h-0 flex-col items-start justify-center gap-1 px-3 py-2 text-start text-sm">
                  <span className="font-semibold">{t(`making.stavesOf.${id}`)}</span>
                  <span className="text-muted-foreground">{t(`making.stavesLine.${id}`)}</span>
                </span>
              )}
            />
          </Field>
          <Group>
            <TempoRow value={tempo} unit={beatUnit(meter)} onChange={setTempo} />
            <MusicPicker
              picks="time"
              look="row"
              label={t('making.timeSignature')}
              value={time}
              onChange={setTime}
            />
            <Row
              as="static"
              title={t('making.bars')}
              control={
                <Stepper
                  label={t('making.bars')}
                  value={bars}
                  min={1}
                  max={200}
                  onChange={setBars}
                  decrease={t('making.fewerBars')}
                  increase={t('making.moreBars')}
                />
              }
            />
          </Group>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <Field
            label={t('making.key')}
            note={signature === 0 ? t('making.keyNone', { key: keyName(key) }) : keyName(key)}
          >
            <MusicPicker picks="key" look="open" value={key} onChange={setKey} />
          </Field>
        </div>
      </div>
    </Dialog>
  )
}
