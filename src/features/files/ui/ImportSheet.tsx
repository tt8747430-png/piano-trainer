import { usePitchName } from '@piano/ui/music'
import { Clipboard, FileUp, Music } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { midi, PIANO } from '@piano/music'
import type { NamedPart } from '@/shared/lib/musicxml'
import { Group, Choice, MakeSheet, Row, Stepper } from '@piano/ui'
import { Spinner } from '@piano/ui/primitives/spinner'
import { Button } from '@piano/ui/primitives/button'
import { LEFT_KINDS, type LeftCounts } from '../model/draft-of-score'
import type { ScoreSources } from '../model/read-song-files'
import type { SongFileProblem } from '../model/song-of-music-xml'
import { MIDI_QUANTIZE, type MidiImportChoice } from '../model/song-of-midi'

export type ImportState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'choosing' }
  | { readonly kind: 'reading'; readonly name: string }
  | {
      readonly kind: 'midi'
      readonly name: string
      readonly bytes: Uint8Array
      readonly choice: MidiImportChoice
    }
  | ({
      readonly kind: 'printed'
      readonly name: string
      readonly named: readonly NamedPart[]
      readonly concert: ReadonlySet<number>
    } & ScoreSources)
  | { readonly kind: 'done'; readonly title: string; readonly leftOut: LeftCounts }
  | { readonly kind: 'failed'; readonly name: string; readonly problem: SongFileProblem }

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
  const left = state.kind === 'done' ? LEFT_KINDS.filter((kind) => state.leftOut[kind]) : []
  return (
    <MakeSheet
      open={state.kind !== 'idle'}
      onOpenChange={(next) => (next ? null : onClose())}
      title={t('import.action')}
      dismiss={state.kind === 'choosing' ? 'cancel' : 'close'}
      footer={
        state.kind === 'midi' || state.kind === 'printed' ? (
          <Button
            size="lg"
            className="w-full"
            onClick={state.kind === 'midi' ? onImportMidi : onImportPrinted}
          >
            {t('import.action')}
          </Button>
        ) : state.kind === 'done' ? (
          <Button size="lg" className="w-full" onClick={onOpen}>
            {into === 'song' ? t('import.open') : t('import.openVersion')}
          </Button>
        ) : state.kind === 'failed' ? (
          <Button size="lg" variant="outline" className="w-full" onClick={onChoose}>
            <FileUp data-icon="inline-start" aria-hidden />
            {t('import.again')}
          </Button>
        ) : undefined
      }
    >
      {state.kind === 'choosing' ? (
        <div className="flex flex-col gap-4">
          <ImportTile
            icon={<FileUp aria-hidden className="size-5" />}
            title={t('import.choose')}
            kinds={t('import.kinds')}
            more={t('import.movements')}
            onClick={onChoose}
          />
          <ImportTile
            icon={<Clipboard aria-hidden className="size-5" />}
            title={t('import.paste.action')}
            kinds={t('import.paste.kinds')}
            onClick={onPaste}
          />
        </div>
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
            <span className="flex size-14 shrink-0 items-center justify-center rounded-control bg-tint-yellow text-foreground">
              <Music aria-hidden className="size-6" />
            </span>
            <span className="min-w-0 text-lg font-bold text-balance break-words">
              {state.title}
            </span>
          </div>
          {left.length === 0 ? (
            <p role="status" className="text-pretty text-muted-foreground">
              {t('import.whole')}
            </p>
          ) : (
            <div className="flex flex-col gap-2 rounded-card bg-tint-yellow px-4 py-3 text-subhead/[1.45]">
              <p className="font-bold">{t('import.leftOut')}</p>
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
        <div className="flex flex-col gap-2">
          <p className="font-bold text-balance">{t('import.failed', { name: state.name })}</p>
          <p role="alert" className="text-pretty">
            {t(`import.problem.${state.problem}`)}
          </p>
        </div>
      ) : null}
    </MakeSheet>
  )
}

function ImportTile({
  icon,
  title,
  kinds,
  more,
  onClick,
}: {
  icon: ReactNode
  title: string
  kinds: string
  more?: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-2 rounded-control bg-card px-4 py-7 text-foreground ring-[1.5px] ring-border ring-inset transition-colors hover:bg-foreground/[0.03]"
    >
      <span className="flex size-12 items-center justify-center rounded-control bg-muted">
        {icon}
      </span>
      <span className="text-base font-bold">{title}</span>
      <span className="text-sm text-muted-foreground">{kinds}</span>
      {more ? <span className="text-sm text-pretty text-muted-foreground">{more}</span> : null}
    </button>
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
        <span className="flex size-14 shrink-0 items-center justify-center rounded-control bg-tint-sky text-foreground">
          <Music aria-hidden className="size-6" />
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-lg font-bold text-balance break-words">{name}</span>
          <span className="text-subhead text-muted-foreground">
            {named.map((part) => part.name).join(' · ')}
          </span>
        </span>
      </div>
      <div className="flex flex-col gap-2">
        <p className="mx-1 text-footnote font-semibold text-muted-foreground">
          {t('import.printed.title')}
        </p>
        <Group>
          {named.map((part) => (
            <Choice
              field="under"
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
        <span className="flex size-14 shrink-0 items-center justify-center rounded-control bg-tint-sky text-foreground">
          <Music aria-hidden className="size-6" />
        </span>
        <span className="min-w-0 text-lg font-bold text-balance break-words">{name}</span>
      </div>
      <Group>
        <Row
          as="static"
          title={t('import.midi.split')}
          control={
            <Stepper
              label={t('import.midi.split')}
              value={choice.split}
              min={PIANO.from + 1}
              max={PIANO.to}
              format={(key) => nameOf(midi(key))}
              onChange={(key) => onChange({ ...choice, split: midi(key) })}
              decrease={t('import.midi.lower')}
              increase={t('import.midi.higher')}
            />
          }
        />
        <Choice
          field="under"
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
