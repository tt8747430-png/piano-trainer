import { PIANO, midi } from '@piano/music'
import { ItemPicture, PAGE_TILES, usePitchName } from '@piano/ui/music'
import { Clipboard, FileUp, TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PieceCover } from '@/entities/library'
import type { Entry } from '@/entities/piece'
import type { NamedPart } from '@/shared/lib/musicxml'
import { Group, Choice, Row, Stepper, Dialog, StatusMessage } from '@piano/ui'
import { Spinner } from '@piano/ui/primitives/spinner'
import { LEFT_KINDS, type LeftCounts } from '../model/draft-of-score'
import type { ScoreSources } from '../model/read-song-files'
import type { SongFileProblem } from '../model/song-of-music-xml'
import type { MidiFile } from '@/shared/lib/read-midi-file'
import { MIDI_QUANTIZE, type MidiImportChoice } from '../model/song-of-midi'

export type ImportState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'choosing' }
  | { readonly kind: 'reading'; readonly name: string }
  | {
      readonly kind: 'midi'
      readonly name: string
      readonly source: string
      readonly file: MidiFile
      readonly choice: MidiImportChoice
    }
  | ({
      readonly kind: 'printed'
      readonly name: string
      readonly named: readonly NamedPart[]
      readonly concert: ReadonlySet<number>
    } & ScoreSources)
  | {
      readonly kind: 'done'
      readonly song: Entry | undefined
      readonly title: string
      readonly movements: number
      readonly leftOut: LeftCounts
    }
  | { readonly kind: 'failed'; readonly name: string; readonly problem: SongFileProblem }

const SPLITS = Array.from({ length: PIANO.to - PIANO.from }, (_, index) =>
  midi(PIANO.from + 1 + index),
)

export function ImportSheet({
  state,
  onChoose,
  onPaste,
  onMidiChoice,
  onImportMidi,
  onPrinted,
  onImportPrinted,
  into,
  onClose,
  onOpen,
}: {
  state: ImportState
  onChoose: () => void
  onPaste: () => void
  onMidiChoice: (choice: MidiImportChoice) => void
  onImportMidi: () => void
  onPrinted: (part: number, concert: boolean) => void
  onImportPrinted: () => void
  into: 'song' | 'version'
  onClose: () => void
  onOpen: () => void
}) {
  const { t } = useTranslation('songs')
  const submit =
    state.kind === 'midi' || state.kind === 'printed'
      ? {
          label: t('import.action'),
          onSubmit: state.kind === 'midi' ? onImportMidi : onImportPrinted,
        }
      : state.kind === 'done'
        ? { label: t(into === 'song' ? 'import.open' : 'import.openVersion'), onSubmit: onOpen }
        : state.kind === 'failed'
          ? {
              label: t('import.again'),
              icon: <FileUp data-icon="inline-start" aria-hidden />,
              onSubmit: onChoose,
            }
          : undefined
  const left = state.kind === 'done' ? LEFT_KINDS.filter((kind) => state.leftOut[kind]) : []
  return (
    <Dialog
      open={state.kind !== 'idle'}
      onOpenChange={(next) => (next ? null : onClose())}
      title={t('import.action')}
      dismiss={state.kind === 'choosing' ? 'cancel' : 'close'}
      submit={submit}
    >
      {state.kind === 'choosing' ? (
        <Group>
          <Row
            size="place"
            icon={FileUp}
            paint="sky"
            title={t('import.choose')}
            detail={t('import.kinds')}
            note={t('import.movements')}
            onClick={onChoose}
          />
          <Row
            size="place"
            icon={Clipboard}
            paint="yellow"
            title={t('import.paste.action')}
            detail={t('import.paste.kinds')}
            onClick={onPaste}
          />
        </Group>
      ) : state.kind === 'midi' ? (
        <MidiChoice name={state.name} choice={state.choice} onChange={onMidiChoice} />
      ) : state.kind === 'printed' ? (
        <PrintedChoice
          name={state.name}
          named={state.named}
          concert={state.concert}
          onChange={onPrinted}
        />
      ) : state.kind === 'reading' ? (
        <p
          role="status"
          aria-busy
          className="flex items-center gap-2 py-2 text-pretty text-muted-foreground"
        >
          <Spinner className="shrink-0" />
          {t('import.reading', { name: state.name })}
        </p>
      ) : state.kind === 'done' ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            {state.song ? <PieceCover entry={state.song} size="row" /> : null}
            <span className="flex min-w-0 flex-col">
              <span className="text-lg font-semibold text-balance break-words">{state.title}</span>
              {state.movements > 1 ? (
                <span className="text-sm text-muted-foreground">
                  {t('import.movementCount', { count: state.movements })}
                </span>
              ) : null}
            </span>
          </div>
          {left.length === 0 ? (
            <p role="status" className="text-pretty text-muted-foreground">
              {t('import.whole')}
            </p>
          ) : (
            <div className="flex flex-col gap-2 card px-4 py-3 text-sm">
              <p className="flex items-start gap-2 font-semibold">
                <TriangleAlert aria-hidden className="h-lh w-4 shrink-0 text-warning" />
                {t('import.leftOut')}
              </p>
              <ul className="flex flex-col gap-1">
                {left.map((kind) => (
                  <li key={kind} className="flex items-baseline gap-4">
                    <span className="min-w-0 flex-1 text-pretty">{t(`import.left.${kind}`)}</span>
                    <span className="shrink-0 font-semibold tabular-nums">
                      {state.leftOut[kind]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : state.kind === 'failed' ? (
        <div role="alert">
          <StatusMessage
            kind="failed"
            title={t('import.failed', { name: state.name })}
            description={t(`import.problem.${state.problem}`)}
          />
        </div>
      ) : null}
    </Dialog>
  )
}

function PrintedChoice({
  name,
  named,
  concert,
  onChange,
}: {
  name: string
  named: readonly NamedPart[]
  concert: ReadonlySet<number>
  onChange: (part: number, concert: boolean) => void
}) {
  const { t } = useTranslation('songs')
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <ItemPicture picture={{ kind: 'icon', ...PAGE_TILES.song }} size="row" />
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-lg font-semibold text-balance break-words">{name}</span>
          <span className="text-sm text-muted-foreground">
            {named.map((part) => part.name).join(' · ')}
          </span>
        </span>
      </div>
      <div className="flex flex-col gap-2">
        <p className="mx-1 section-label">{t('import.printed.title')}</p>
        <Group>
          {named.map((part) => (
            <Choice
              field
              key={part.part}
              label={part.name}
              value={concert.has(part.part) ? 'concert' : 'written'}
              options={[
                { value: 'written', label: t('import.printed.written', { key: part.key }) },
                { value: 'concert', label: t('import.printed.concert') },
              ]}
              onChange={(value) => onChange(part.part, value === 'concert')}
            />
          ))}
        </Group>
      </div>
    </div>
  )
}

function MidiChoice({
  name,
  choice,
  onChange,
}: {
  name: string
  choice: MidiImportChoice
  onChange: (choice: MidiImportChoice) => void
}) {
  const { t } = useTranslation('songs')
  const nameOf = usePitchName()
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <ItemPicture picture={{ kind: 'icon', ...PAGE_TILES.song }} size="row" />
        <span className="min-w-0 text-lg font-semibold text-balance break-words">{name}</span>
      </div>
      <Group>
        <Row
          as="static"
          title={t('import.midi.split')}
          control={
            <Stepper
              label={t('import.midi.split')}
              value={choice.split}
              values={SPLITS}
              format={nameOf}
              onChange={(split) => onChange({ ...choice, split })}
              decrease={t('import.midi.lower')}
              increase={t('import.midi.higher')}
            />
          }
        />
        <Choice
          field
          label={t('import.midi.quantize')}
          value={choice.quantize}
          options={MIDI_QUANTIZE.map((quantize) => ({
            value: quantize,
            label: quantize === 'auto' ? t('import.midi.auto') : `1/${quantize}`,
          }))}
          onChange={(quantize) => onChange({ ...choice, quantize })}
        />
        <Row
          as="switch"
          title={t('import.midi.chords')}
          description={t('import.midi.chordsHow')}
          checked={choice.chords}
          onCheckedChange={(chords) => onChange({ ...choice, chords })}
        />
      </Group>
    </div>
  )
}
