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
import { usePickerLayout } from './picker-layout'
import { KEY_COUNTS, sameChoice, type NoteSpellings } from './ring-places'
import { TimeRing } from './TimeRing'
import { TimeTiles } from './TimeTiles'
import { sameTime, useTimeName, type WrittenTime } from './time-value'

interface Frame {
  readonly label?: string
  readonly look?: 'field' | 'bare' | 'title' | 'row' | 'open'
  readonly trigger?: ReactElement
  readonly className?: string
}

interface NotePick {
  readonly picks: 'note'
  readonly value: SpelledNote
  readonly onChange: (note: SpelledNote) => void
  readonly spellings?: NoteSpellings
  readonly naming?: 'note' | 'chord' | 'tonic'
}

interface KeyPick {
  readonly picks: 'key'
  readonly value: Key
  readonly onChange: (key: Key) => void
  readonly spellings?: NoteSpellings
  readonly oneMode?: boolean
  readonly atonal?: boolean
  readonly after?: ReactNode
}

interface KeysPick {
  readonly picks: 'keys'
  readonly value: readonly Key[]
  readonly onChange: (keys: Key[]) => void
}

interface TimePick {
  readonly picks: 'time'
  readonly value: WrittenTime
  readonly onChange: (time: WrittenTime) => void
  readonly barred?: (meter: Meter) => boolean
  readonly after?: ReactNode
}

type MusicPickerProps = Frame & (NotePick | KeyPick | KeysPick | TimePick)

function Framed({
  label = '',
  look = 'field',
  trigger,
  className,
  face,
  children,
}: Frame & {
  face: string
  children: (close: () => void, fills: boolean) => ReactNode
}) {
  if (look === 'open') return children(() => undefined, true)
  return (
    <Picker
      label={label}
      face={face}
      spoken={face}
      look={look === 'row' ? 'field' : look}
      align={look === 'row' ? 'end' : 'start'}
      fits
      {...(look === 'row'
        ? { trigger: <Row as="select" title={label} value={face} /> }
        : trigger
          ? { trigger }
          : {})}
      {...(className ? { className } : {})}
    >
      {({ close }) => children(close, false)}
    </Picker>
  )
}

function NotePicker({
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
    <Framed {...frame} face={naming === 'tonic' ? nameTonic(value) : nameOf(value)}>
      {(close, fills) => (
        <NoteRing
          label={frame.label ?? ''}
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
  value,
  onChange,
  spellings = 'both',
  oneMode = false,
  atonal = false,
  after,
  ...frame
}: Frame & KeyPick) {
  const { t } = useTranslation('music')
  const name = useKeyName()
  const layout = usePickerLayout()
  const label = frame.label ?? t('key.label')
  return (
    <Framed {...frame} label={label} face={name(value)}>
      {(close, fills) =>
        layout === 'palette' ? (
          <KeyTiles label={label} value={value} onChange={onChange} atonal={atonal} after={after} />
        ) : (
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
        )
      }
    </Framed>
  )
}

function KeysPicker({ value, onChange, ...frame }: Frame & KeysPick) {
  const { t } = useTranslation(['music', 'common'])
  const label = frame.label ?? t('music:key.label')
  return (
    <Framed
      {...frame}
      label={label}
      face={t('common:picker.chosen', { count: value.length, total: KEY_COUNTS.length })}
    >
      {(_close, fills) => (
        <KeysRing label={label} value={value} onChange={onChange} fills={fills} />
      )}
    </Framed>
  )
}

const NONE_BARRED = () => false

function TimePicker({ value, onChange, barred = NONE_BARRED, after, ...frame }: Frame & TimePick) {
  const { t } = useTranslation('music')
  const name = useTimeName()
  const layout = usePickerLayout()
  const label = frame.label ?? t('timeField.label')
  const shown = { label, value, barred }
  return (
    <Framed {...frame} label={label} face={name(value)}>
      {(close, fills) =>
        layout === 'palette' ? (
          <TimeTiles {...shown} onChange={onChange} after={after} />
        ) : (
          <TimeRing
            {...shown}
            fills={fills}
            onCustom={onChange}
            onChange={(next) => {
              close()
              if (!sameTime(next, value)) onChange(next)
            }}
          />
        )
      }
    </Framed>
  )
}

export function MusicPicker(props: MusicPickerProps) {
  switch (props.picks) {
    case 'note':
      return <NotePicker {...props} />
    case 'key':
      return <KeyPicker {...props} />
    case 'keys':
      return <KeysPicker {...props} />
    case 'time':
      return <TimePicker {...props} />
  }
}
