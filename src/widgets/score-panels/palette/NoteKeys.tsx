import { Chevron } from '@piano/ui'
import { MusicSign } from '@piano/ui/music'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { cn } from '@piano/ui/lib'
import { hasFinePointer, useLongPress } from '@/shared/lib'
import {
  headOf,
  carriesQuarterTone,
  carriesMicrotone,
  carriesNaturalSign,
  type NaturalSign,
  spellNotes,
  DOT_COUNTS,
  INSERT_SCOPES,
  shownValue,
  type GraceKind,
  useEditorState,
  useScoreEditorContext,
  useCommand,
  useCommandLabel,
  VALUE_WORDS,
} from '@/features/edit-score'
import {
  beatIsDotted,
  NOTEHEADS,
  QUARTER_ACCIDENTALS,
  MICROTONES,
  type QuarterAccidental,
  type Microtone,
} from '@piano/music'
import { NOTE_VALUES, TUPLET_COUNTS, type NoteValue } from '@piano/music/notation'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@piano/ui/primitives/dropdown-menu'
import type { SmuflName } from '@piano/ui/smufl'
import { faceOf, type PaletteCommand } from './faces/command-faces'
import { ACCIDENTAL_EM } from './faces/key-face'
import { OCTAVE_LINES } from './key-lists'
import { usePalettePlace } from './palette-place'
import {
  CommandKey,
  CommandKeys,
  KeyGrid,
  PaletteKey,
  PopoverKey,
  type Remembered,
} from './palette-keys'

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

const QUARTER_PATHS: Readonly<Record<QuarterAccidental, string>> = {
  'quarter-sharp': 'M12 4v16M8 10.5l8-2M8 15.5l8-2',
  'three-quarter-sharp': 'M7 4v16M12 4v16M17 4v16M5 10.5l14-3M5 15.5l14-3',
  'quarter-flat': 'M15 3v17c-4-1-7-3-7-5.5S12 11 15 13',
  'three-quarter-flat': 'M11 3v17c-4-1-6-3-6-5.5S9 11 11 13M13 3v17c4-1 6-3 6-5.5S15 11 13 13',
}

const NATURAL_SIGNS = [
  { sign: 1, label: 'naturalSharp', drawn: ['accidentalNatural', 'accidentalSharp'] },
  { sign: -1, label: 'naturalFlat', drawn: ['accidentalNatural', 'accidentalFlat'] },
] as const satisfies readonly {
  sign: NaturalSign
  label: string
  drawn: readonly SmuflName[]
}[]

function NaturalSignKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const spelt = useEditorState((state) => spellNotes(state).length > 0)
  const carried = useEditorState(
    useShallow((state) => {
      const notes = spellNotes(state)
      return NATURAL_SIGNS.map(({ sign }) => carriesNaturalSign(notes, sign))
    }),
  )
  return NATURAL_SIGNS.map(({ sign, label, drawn }, i) => (
    <PaletteKey
      key={label}
      label={t(`accidentals.${label}`)}
      pressed={carried[i] ?? false}
      reason={spelt ? undefined : t('reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'naturalSign', sign })}
    >
      <MusicSign sign={drawn} em={ACCIDENTAL_EM} />
    </PaletteKey>
  ))
}

function QuarterToneKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const spelt = useEditorState((state) => spellNotes(state).length > 0)
  const carried = useEditorState(
    useShallow((state) => {
      const notes = spellNotes(state)
      return QUARTER_ACCIDENTALS.map((kind) => carriesQuarterTone(notes, kind))
    }),
  )
  return QUARTER_ACCIDENTALS.map((kind, i) => (
    <PaletteKey
      key={kind}
      label={t(`accidentals.${kind}`)}
      pressed={carried[i] ?? false}
      reason={spelt ? undefined : t('reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'quarterTone', accidental: kind })}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none">
        <path d={QUARTER_PATHS[kind]} stroke="currentColor" strokeWidth="1.8" />
      </svg>
    </PaletteKey>
  ))
}

const MICROTONE_GLYPHS: Readonly<Record<Microtone, SmuflName>> = {
  'koma-sharp': 'accidentalKomaSharp',
  'bakiye-sharp': 'accidentalBakiyeSharp',
  'kucuk-mucenneb-sharp': 'accidentalKucukMucennebSharp',
  'buyuk-mucenneb-sharp': 'accidentalBuyukMucennebSharp',
  'koma-flat': 'accidentalKomaFlat',
  'bakiye-flat': 'accidentalBakiyeFlat',
  'kucuk-mucenneb-flat': 'accidentalKucukMucennebFlat',
  'buyuk-mucenneb-flat': 'accidentalBuyukMucennebFlat',
  sori: 'accidentalSori',
  koron: 'accidentalKoron',
}

function MicrotoneKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const spelt = useEditorState((state) => spellNotes(state).length > 0)
  const carried = useEditorState(
    useShallow((state) => {
      const notes = spellNotes(state)
      return MICROTONES.map((kind) => carriesMicrotone(notes, kind))
    }),
  )
  return MICROTONES.map((kind, i) => (
    <PaletteKey
      key={kind}
      label={t(`accidentals.${kind}`)}
      pressed={carried[i] ?? false}
      reason={spelt ? undefined : t('reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'microtone', accidental: kind })}
    >
      <MusicSign sign={MICROTONE_GLYPHS[kind]} em={ACCIDENTAL_EM} />
    </PaletteKey>
  ))
}

interface CornerOption<K extends string> {
  readonly key: K
  readonly label: string
}

function CornerKey<K extends string>({
  command,
  label,
  options,
  chosen,
  onChoose,
  remembered = true,
}: Remembered & {
  command: PaletteCommand
  label: string
  options: readonly CornerOption<K>[]
  chosen: K
  onChoose: (key: K) => void
}) {
  const { t } = useTranslation('editor')
  const [open, setOpen] = useState(false)
  const { state, reason, run } = useCommand(command)
  const disabled = !state.enabled
  const press = useLongPress({
    onLongPress: () => {
      if (!disabled) setOpen(true)
    },
    onTap: () => run(hasFinePointer() ? 'pointer' : 'touch'),
  })
  const inRow = usePalettePlace().written !== null
  const choices = t('toolbox.choices', { name: label })
  return (
    <PaletteKey
      label={label}
      command={command}
      tool={remembered ? command : undefined}
      {...(state.checked === undefined ? {} : { pressed: state.checked })}
      disabled={disabled}
      reason={disabled ? reason : undefined}
      {...press}
      onContextMenu={(event) => {
        event.preventDefault()
        if (!disabled) setOpen(true)
      }}
      corner={
        <DropdownMenu open={open && !disabled} onOpenChange={setOpen} modal={false}>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label={choices}
                title={choices}
                disabled={disabled}
                className={cn(
                  'absolute end-0 grid w-6 rounded-inner bg-card text-muted-foreground reacts hover:text-foreground focus-visible:-outline-offset-3 disabled:bg-transparent disabled:text-muted-foreground/40 aria-expanded:text-foreground',
                  inRow ? 'inset-y-0 place-items-center' : 'bottom-0 h-6 place-items-end p-1',
                )}
              >
                {inRow ? (
                  <Chevron opens="down" />
                ) : (
                  <svg aria-hidden viewBox="0 0 8 8" className="size-2" fill="currentColor">
                    <path d="M8 0v8H0z" />
                  </svg>
                )}
              </button>
            }
          />
          <DropdownMenuContent side="right" align="start">
            <DropdownMenuRadioGroup
              aria-label={label}
              value={chosen}
              onValueChange={(value: K) => onChoose(value)}
            >
              {options.map((option) => (
                <DropdownMenuRadioItem key={option.key} value={option.key} closeOnClick>
                  {option.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    >
      {faceOf(command).picture}
    </PaletteKey>
  )
}

function InsertKey(props: Remembered) {
  const { t } = useTranslation(['editor', 'common'])
  const { actions } = useScoreEditorContext()
  const { label } = useCommand('score/insert')
  const scope = useEditorState((state) => state.insertScope)
  return (
    <CornerKey
      command="score/insert"
      label={t('common:withNote', { label, note: t(`toolbox.insert.${scope}`) })}
      options={INSERT_SCOPES.map((each) => ({ key: each, label: t(`toolbox.insert.${each}`) }))}
      chosen={scope}
      onChoose={(each) => actions.dispatch({ type: 'insertScope', scope: each })}
      {...props}
    />
  )
}

const VOICE_COMMANDS = [
  'score/new-voice',
  'score/new-slash-voice',
  'score/next-voice',
] as const satisfies readonly PaletteCommand[]
type VoiceCommand = (typeof VOICE_COMMANDS)[number]

function CreateVoiceKey(props: Remembered) {
  const [command, setCommand] = useState<VoiceCommand>('score/new-voice')
  const labelOf = useCommandLabel()
  const { actions } = useScoreEditorContext()
  return (
    <CornerKey
      command={command}
      label={labelOf(command)}
      options={VOICE_COMMANDS.map((each) => ({ key: each, label: labelOf(each) }))}
      chosen={command}
      onChoose={(each) => {
        setCommand(each)
        actions.run(each, 'pointer')
      }}
      {...props}
    />
  )
}

export function DotKey(props: Remembered) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const dotting = useEditorState((state) => state.dotting)
  return (
    <CornerKey
      command="score/dot"
      label={t('toolbox.dottedCount', { count: dotting })}
      options={DOT_COUNTS.map((each) => ({
        key: String(each),
        label: t('toolbox.dots', { count: each }),
      }))}
      chosen={String(dotting)}
      onChoose={(each) => {
        const dots = DOT_COUNTS.find((count) => String(count) === each)
        if (dots === undefined) return
        actions.dispatch({ type: 'dotting', dots })
        actions.dispatch({ type: 'dot', dots })
      }}
      {...props}
    />
  )
}

const GRACE_KINDS = ['acciaccatura', 'appoggiatura'] as const satisfies readonly GraceKind[]

export function GraceKey(props: Remembered) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const kind = useEditorState((state) => state.graceKind)
  return (
    <CornerKey
      command="score/grace"
      label={t(`toolbox.grace.${kind}`)}
      options={GRACE_KINDS.map((each) => ({ key: each, label: t(`toolbox.grace.${each}`) }))}
      chosen={kind}
      onChoose={(each) => actions.dispatch({ type: 'graceKind', kind: each })}
      {...props}
    />
  )
}

const CORNER_KEYS = {
  'score/dot': DotKey,
  'score/grace': GraceKey,
  'score/insert': InsertKey,
  'score/new-voice': CreateVoiceKey,
} as const satisfies Partial<Record<PaletteCommand, (props: Remembered) => ReactNode>>

const hasCorner = (command: PaletteCommand): command is keyof typeof CORNER_KEYS =>
  Object.hasOwn(CORNER_KEYS, command)

export function RecentCommandKey({ command }: { command: PaletteCommand }) {
  const Key = hasCorner(command) ? CORNER_KEYS[command] : null
  return Key ? <Key remembered={false} /> : <CommandKey command={command} remembered={false} />
}

export function KeyAccidentalKeys() {
  return (
    <>
      <CommandKeys
        commands={[
          'score/accidental-doubleFlat',
          'score/accidental-doubleSharp',
          'score/accidental-tripleFlat',
          'score/accidental-tripleSharp',
        ]}
      />
      <NaturalSignKeys />
      <QuarterToneKeys />
      <MicrotoneKeys />
    </>
  )
}

const STAFF_NOTE_KEYS = [
  'score/flag-cue',
  'score/flag-laissezVibrer',
  'score/flag-forced',
  'score/flag-mute',
  'score/span-flag-dashed',
  'score/flag-tieDashed',
  'score/span-flag-niente',
  'score/flag-fingerCautionary',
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
