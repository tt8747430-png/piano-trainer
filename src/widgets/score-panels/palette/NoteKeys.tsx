import { MusicSign } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { hasFinePointer } from '@/shared/lib'
import { headOf, shownValue, useEditorState, VALUE_WORDS } from '@/features/edit-score'
import { beatIsDotted, NOTEHEADS } from '@piano/music'
import { NOTE_VALUES, TUPLET_COUNTS, type NoteValue } from '@piano/music/notation'
import { faceOf, type PaletteCommand } from './faces/command-faces'
import { OCTAVE_LINES } from './key-lists'
import { CommandKey, CommandKeys, KeyGrid, PopoverKey } from './palette-keys'
import { KeyAccidentalKeys } from './AccidentalKeys'
import { CreateVoiceKey, GraceKey, InsertKey } from './ChoicesKeys'

const PAST_TOOLBAR = [0.5, 32, 64, 128] as const
export function ValueKeys({ values = NOTE_VALUES }: { values?: readonly NoteValue[] }) {
  const { t } = useTranslation('editor')
  return (
    <div role="group" aria-label={t('values.label')} className="contents">
      {values.map((option) => (
        <CommandKey key={option} command={`score/value-${VALUE_WORDS[option]}`} />
      ))}
    </div>
  )
}

const STAFF_NOTE_KEYS = [
  'score/flag-cue',
  'score/flag-laissezVibrer',
  'score/flag-forced',
  'score/flag-mute',
  'score/span-flag-dashed',
  'score/span-flag-editorial',
  'score/flag-tieDashed',
  'score/span-flag-niente',
  'score/flag-fingerCautionary',
  'score/flag-fingerEditorial',
  'score/flag-trillUpper',
  'score/extend-to-next',
  'score/shorten-to-next',
  'score/repeat',
] as const satisfies readonly PaletteCommand[]

export function NoteKeys() {
  const onStaff = useEditorState((state) => state.layer !== 'chords')
  return (
    <KeyGrid>
      <CommandKeys commands={['score/select-tool', 'score/note-input']} />
      {hasFinePointer() ? null : <CommandKey command="score/add-on-drag" />}
      <CommandKeys commands={['score/pitch-first', 'score/chord-input']} />
      <InsertKey />
      <CommandKeys commands={['score/lock-duration', 'score/force-input']} />
      <CreateVoiceKey />
      <TupletsKey upright />
      <GraceKey />
      <CommandKey command="score/scissors" />
      <ValueKeys values={PAST_TOOLBAR} />
      {onStaff ? <CommandKeys commands={STAFF_NOTE_KEYS} /> : null}
    </KeyGrid>
  )
}

export function TupletsKey({ upright = false }: { upright?: boolean }) {
  const { t } = useTranslation('editor')
  const compound = useEditorState((state) => beatIsDotted(state.draft.meter))
  const on = useEditorState((state) => shownValue(state)?.tuplet !== undefined)
  const label = t('palette.groups.tuplets')
  return (
    <PopoverKey
      label={label}
      pressed={on}
      upright={upright}
      {...(upright ? {} : { span: 'wide' as const })}
      face={<MusicSign sign={{ tuplet: compound ? 2 : 3 }} />}
    >
      <KeyGrid label={label} fit>
        {TUPLET_COUNTS.map((num) => (
          <CommandKey key={num} command={`score/tuplet-${num}`} />
        ))}
        <CommandKey command="score/field-tuplet" />
      </KeyGrid>
    </PopoverKey>
  )
}

function NoteheadsKey() {
  const { t } = useTranslation('editor')
  const head = useEditorState((state) => headOf(state))
  const label = t('noteheads.label')
  return (
    <PopoverKey
      label={label}
      pressed={Boolean(head)}
      span="wide"
      face={faceOf(`score/notehead-${head ?? 'cross'}`).picture}
    >
      <KeyGrid label={label} fit>
        <CommandKey command="score/notehead-normal" />
        {NOTEHEADS.map((each) => (
          <CommandKey key={each} command={`score/notehead-${each}`} />
        ))}
      </KeyGrid>
    </PopoverKey>
  )
}

export function PitchKeys() {
  return (
    <KeyGrid>
      <KeyAccidentalKeys />
      <CommandKeys
        commands={[
          'score/courtesy',
          'score/courtesy-square',
          'score/remove-accidentals',
          'score/flag-uncautioned',
          'score/step-up',
          'score/step-down',
          'score/semitone-up',
          'score/semitone-down',
          'score/octave-up',
          'score/octave-down',
          'score/field-interval',
          'score/field-moveBy',
          'score/cross-up',
          'score/cross-down',
          'score/stem-up',
          'score/stem-down',
          ...OCTAVE_LINES,
          'score/beam-auto',
          'score/beam-join',
          'score/beam-break',
          'score/beam-start',
          'score/beam-secondary',
          'score/flag-featherAccel',
          'score/flag-featherRit',
          'score/flag-beamCentred',
          'score/flag-beamletLeft',
          'score/flag-beamletRight',
          'score/regroup',
          'score/retrograde',
          'score/invert',
          'score/rotate-left',
          'score/transform-scale',
          'score/map-pitches',
          'score/halve',
          'score/double',
          'score/explode',
          'score/implode',
        ]}
      />
      <NoteheadsKey />
      <CommandKey command="score/rhythm-slash" />
    </KeyGrid>
  )
}
