import { useNavigate } from '@tanstack/react-router'
import { type FormEvent, type ReactNode, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { libraryCatalog, useLibraryStoreApi, type CollectionId } from '@/entities/library'
import { editableSongs, TITLE_MAX, useSongsRepository } from '@/entities/piece'
import {
  makeSong,
  PIANO_ONLY,
  START_BARS,
  START_TEMPO,
  useCreateBuiltInSong,
  type ScoreStaves,
} from '@/features/edit-score'
import { moveTo } from '@/features/manage-items'
import { useKeyName } from '@/shared/i18n'
import {
  beatUnit,
  C_MAJOR,
  keySignature,
  printedNote,
  signatureKey,
  type Key,
  type Meter,
} from '@/shared/lib/music'
import { Choice, Group, MakeSheet, Problem, Row, Spinner, Stepper } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'

const STAVES = [
  { id: 'piano', staves: PIANO_ONLY },
  { id: 'melody', staves: { piano: false, instruments: ['voice'] } },
  { id: 'voicePiano', staves: { piano: true, instruments: ['voice'] } },
] as const satisfies readonly { id: string; staves: ScoreStaves }[]
type StavesId = (typeof STAVES)[number]['id']

const SHARPS = [1, 2, 3, 4, 5, 6, 7] as const
const FLATS = [-1, -2, -3, -4, -5, -6, -7] as const

const METERS = ['2/4', '3/4', '4/4', '6/8', '3/8', '12/8'] as const satisfies readonly Meter[]

function Part({ label, value, children }: { label: string; value?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="mx-1 flex items-baseline justify-between gap-3">
        <span className="text-footnote font-semibold text-muted-foreground">{label}</span>
        {value ? <span className="text-footnote text-foreground">{value}</span> : null}
      </div>
      {children}
    </div>
  )
}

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
  const { t } = useTranslation('songs')
  const newSongId = useId()
  const keyName = useKeyName()
  const songs = useSongsRepository()
  const library = useLibraryStoreApi()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [stavesId, setStavesId] = useState<StavesId>('piano')
  const [tempo, setTempo] = useState(START_TEMPO)
  const [bars, setBars] = useState(START_BARS)
  const [key, setKey] = useState<Key>(C_MAJOR)
  const [meter, setMeter] = useState<Meter>('4/4')
  const [making, setMaking] = useState(false)
  const [failed, setFailed] = useState(false)
  const createBuiltIn = useCreateBuiltInSong()
  const named = title.trim() !== ''
  const signature = keySignature(key)
  const staves = STAVES.find((each) => each.id === stavesId)?.staves ?? PIANO_ONLY
  const start = {
    staves,
    tempo,
    tempoUnit: beatUnit(meter),
    tempoText: null,
    bars,
    timeSymbol: false,
    pickup: 0,
  }
  const makeBuiltIn = async (collection: string) => {
    setMaking(true)
    setFailed(false)
    const made = await createBuiltIn({ title, key, meter, collection, ...start })
    setMaking(false)
    if (!made.ok) return setFailed(true)
    await navigate({ to: '/edit/$pieceId', params: { pieceId: made.value } })
  }
  const make = () => {
    const id = songs.making && makeSong(songs.making, { title, key, meter, ...start })
    if (!id) return
    if (playlist)
      moveTo(
        library,
        libraryCatalog(editableSongs(songs)),
        { songs: [id], playlists: [] },
        playlist,
      )
    void navigate({ to: '/edit/$pieceId', params: { pieceId: id }, search: { record: false } })
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!named || making) return
    if (collection) void makeBuiltIn(collection)
    else make()
  }
  return (
    <MakeSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('making.title')}
      footer={
        <div className="flex flex-col gap-2">
          <Button
            type="submit"
            form={newSongId}
            size="lg"
            className="w-full"
            disabled={!named || making}
          >
            {making ? <Spinner data-icon="inline-start" /> : null}
            {making ? t('making.making') : t('making.create')}
          </Button>
          {failed ? <Problem>{t('making.failed')}</Problem> : null}
        </div>
      }
    >
      <form id={newSongId} onSubmit={submit} className="flex flex-col gap-5">
        <label className="flex flex-col gap-2">
          <span className="mx-1 caps">{t('making.name')}</span>
          <input
            autoFocus
            value={title}
            maxLength={TITLE_MAX}
            placeholder={t('making.namePlaceholder')}
            enterKeyHint="done"
            onChange={(event) => setTitle(event.target.value)}
            className="h-13 rounded-card bg-card px-4 text-base text-foreground ring-1 ring-border outline-none placeholder:text-muted-foreground"
          />
        </label>
        <Part label={t('making.staves')}>
          <Choice
            look="tiles"
            again
            label={t('making.staves')}
            value={stavesId}
            options={STAVES.map(({ id }) => ({ value: id, label: t(`making.stavesOf.${id}`) }))}
            onChange={setStavesId}
            columns={3}
            tileClassName="flex min-h-16 flex-col items-start justify-center gap-0.5 px-3 py-2 text-start"
            tile={({ value: id }) => (
              <>
                <span className="text-subhead font-semibold">{t(`making.stavesOf.${id}`)}</span>
                <span className="text-footnote text-muted-foreground group-aria-checked:text-background/75">
                  {t(`making.stavesLine.${id}`)}
                </span>
              </>
            )}
          />
        </Part>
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
                format={(bpm) => `♩ = ${bpm}`}
                onChange={setTempo}
                decrease={t('making.slower')}
                increase={t('making.faster')}
              />
            }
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
        <Part
          label={t('making.key')}
          value={
            signature === 0
              ? t('making.keyNone', { key: keyName(C_MAJOR) })
              : keyName(signatureKey(signature, false))
          }
        >
          <Choice
            look="tiles"
            again
            label={t('making.key')}
            value={signature === 0 ? null : signature}
            options={[...SHARPS, ...FLATS].map((count) => ({
              value: count,
              label: keyName(signatureKey(count, false)),
            }))}
            onChange={(count) => setKey(signature === count ? C_MAJOR : signatureKey(count, false))}
            columns={7}
            className="gap-1"
            tileClassName="flex h-14 flex-col items-center justify-center gap-0.5"
            tile={({ value: count }) => (
              <>
                <span className="text-base/[1.1] font-semibold">
                  {printedNote(signatureKey(count, false).tonic)}
                </span>
                <span className="text-xs/none opacity-70">
                  {Math.abs(count)}
                  {count > 0 ? '♯' : '♭'}
                </span>
              </>
            )}
          />
        </Part>
        <Part label={t('making.timeSignature')}>
          <Choice
            look="tiles"
            again
            label={t('making.timeSignature')}
            value={meter}
            options={METERS.map((each) => ({ value: each, label: each }))}
            onChange={setMeter}
            columns={6}
            className="gap-1"
            tileClassName="flex h-15 flex-col items-center justify-center font-display text-[1.1875rem]/[0.95] font-bold"
            tile={({ value: each }) => (
              <>
                <span>{each.split('/')[0]}</span>
                <span>{each.split('/')[1]}</span>
              </>
            )}
          />
        </Part>
      </form>
    </MakeSheet>
  )
}
