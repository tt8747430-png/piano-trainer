import type { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { printedNote, sameKey, type Key, type Meter, type SpelledNote } from '@piano/music'
import { useNoteSpelling } from '../../lib/note-spelling'
import { useKeyName } from '../../lib/use-key-name'
import { useTonicName } from '../../lib/use-tonic-name'
import { Picker } from '../../Picker'
import { Row } from '../../Row'
import { KeyRing } from './KeyRing'
import { KeysRing } from './KeysRing'
import { KeyTiles } from './KeyTiles'
import { NoteRing } from './NoteRing'
import { KEY_COUNTS, sameChoice, type NoteSpellings } from './ring-places'
import { TimeRing } from './TimeRing'
import { TimeTiles } from './TimeTiles'
import { NONE_BARRED, sameTime, useTimeName, type WrittenTime } from './time-value'

interface OwnButton {
  readonly look?: 'field' | 'bare' | 'title'
  readonly className?: string
  readonly trigger?: never
}

interface GivenButton {
  readonly trigger: ReactElement
  readonly look?: never
  readonly className?: never
}

interface NoButton<Look extends 'row' | 'open'> {
  readonly look: Look
  readonly trigger?: never
  readonly className?: never
}

type Frame = OwnButton | GivenButton | NoButton<'row'> | NoButton<'open'>

interface Palette {
  readonly look: 'palette'
  readonly label?: string
  readonly after?: ReactNode
}

interface NotePick {
  readonly picks: 'note'
  readonly label: string
  readonly value: SpelledNote
  readonly onChange: (note: SpelledNote) => void
  readonly spellings?: NoteSpellings
  readonly naming?: 'note' | 'chord' | 'tonic'
}

interface KeyValue {
  readonly picks: 'key'
  readonly value: Key
  readonly onChange: (key: Key) => void
}

interface KeyPick extends KeyValue {
  readonly label?: string
  readonly spellings?: NoteSpellings
  readonly oneMode?: boolean
}

interface KeyPalette extends KeyValue, Palette {
  readonly atonal?: boolean
}

interface KeysPick {
  readonly picks: 'keys'
  readonly label?: string
  readonly value: readonly Key[]
  readonly onChange: (keys: Key[]) => void
}

interface TimeValue {
  readonly picks: 'time'
  readonly value: WrittenTime
  readonly onChange: (time: WrittenTime) => void
  readonly barred?: (meter: Meter) => boolean
}

interface TimePick extends TimeValue {
  readonly label?: string
}

interface TimePalette extends TimeValue, Palette {}

type MusicPickerProps =
  (Frame & (NotePick | KeyPick | KeysPick | TimePick)) | KeyPalette | TimePalette

function Framed({
  label,
  frame,
  face,
  children,
}: {
  label: string
  frame: Frame
  face: string
  children: (close: () => void, fills: boolean) => ReactNode
}) {
  if (frame.look === 'open') return children(() => undefined, true)
  const button =
    frame.look === 'row'
      ? { align: 'end' as const, trigger: <Row as="select" title={label} value={face} /> }
      : frame.trigger
        ? { trigger: frame.trigger }
        : { look: frame.look, className: frame.className, face }
  return (
    <Picker label={label} {...button}>
      {({ close }) => children(close, false)}
    </Picker>
  )
}

function NotePicker({
  label,
  value,
  onChange,
  spellings = 'both',
  naming = 'note',
  ...frame
}: Frame & NotePick) {
  const spell = useNoteSpelling()
  const nameTonic = useTonicName()
  const nameOf = naming === 'chord' ? printedNote : spell
  return (
    <Framed
      label={label}
      frame={frame}
      face={naming === 'tonic' ? nameTonic(value) : nameOf(value)}
    >
      {(close, fills) => (
        <NoteRing
          label={label}
          value={value}
          spellings={spellings}
          nameOf={nameOf}
          fills={fills}
          onChange={(next) => {
            close()
            if (!sameChoice(spellings, next, value)) onChange(next)
          }}
        />
      )}
    </Framed>
  )
}

function KeyPicker({
  label: given,
  value,
  onChange,
  spellings = 'both',
  oneMode = false,
  ...frame
}: Frame & KeyPick) {
  const { t } = useTranslation('music')
  const name = useKeyName()
  const label = given ?? t('key.label')
  return (
    <Framed label={label} frame={frame} face={name(value)}>
      {(close, fills) => (
        <KeyRing
          label={label}
          value={value}
          oneMode={oneMode}
          spellings={spellings}
          fills={fills}
          onChange={(next) => {
            if (next.minor === value.minor) close()
            if (!sameKey(next, value)) onChange(next)
          }}
        />
      )}
    </Framed>
  )
}

function KeysPicker({ label: given, value, onChange, ...frame }: Frame & KeysPick) {
  const { t } = useTranslation(['music', 'common'])
  const label = given ?? t('music:key.label')
  return (
    <Framed
      label={label}
      frame={frame}
      face={t('common:picker.chosen', { count: value.length, total: KEY_COUNTS.length })}
    >
      {(_close, fills) => (
        <KeysRing label={label} value={value} onChange={onChange} fills={fills} />
      )}
    </Framed>
  )
}

function TimePicker({
  label: given,
  value,
  onChange,
  barred = NONE_BARRED,
  ...frame
}: Frame & TimePick) {
  const { t } = useTranslation('music')
  const name = useTimeName()
  const label = given ?? t('timeField.label')
  return (
    <Framed label={label} frame={frame} face={name(value)}>
      {(close, fills) => (
        <TimeRing
          label={label}
          value={value}
          barred={barred}
          fills={fills}
          onCustom={onChange}
          onChange={(next) => {
            close()
            if (!sameTime(next, value)) onChange(next)
          }}
        />
      )}
    </Framed>
  )
}

export function MusicPicker(props: MusicPickerProps) {
  switch (props.picks) {
    case 'note':
      return <NotePicker {...props} />
    case 'key':
      return props.look === 'palette' ? <KeyTiles {...props} /> : <KeyPicker {...props} />
    case 'keys':
      return <KeysPicker {...props} />
    case 'time':
      return props.look === 'palette' ? <TimeTiles {...props} /> : <TimePicker {...props} />
  }
}
