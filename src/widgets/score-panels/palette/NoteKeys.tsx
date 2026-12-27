import { type ReactNode, use, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  ArrowUpDown,
  RotateCw,
  Replace,
  Shuffle,
  ChevronDown,
  Lock,
  Merge,
  MousePointer2,
  Pointer,
  Scissors,
  Split,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { FieldKey } from './FieldKey'
import { cn, hasFinePointer, useLongPress } from '@/shared/lib'
import {
  type SpanFlag,
  type NoteFlag,
  headOf,
  carriesQuarterTone,
  carriesMicrotone,
  carriesNaturalSign,
  type NaturalSign,
  spellNotes,
  DOT_COUNTS,
  INSERT_SCOPES,
  shownValue,
  type ChosenValue,
  type GraceKind,
  type CommandId,
  useEditorState,
  useScoreEditorContext,
  useCommand,
  useCommandLabel,
} from '@/features/edit-score'
import {
  BEAM_MARKS,
  isCompound,
  NOTEHEADS,
  QUARTER_ACCIDENTALS,
  MICROTONES,
  type Accidental,
  type BeamMark,
  type Notehead,
  type QuarterAccidental,
  type Microtone,
} from '@/shared/lib/music'
import { NOTE_VALUES, TUPLET_COUNTS, type NoteValue, type TupletCount } from '@/shared/lib/notation'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/shared/ui/primitives/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/primitives/popover'
import { VALUE_GLYPHS, VALUE_WORDS } from '@/features/edit-score'
import { PaletteFormContext, ToolbarHere } from './palette-form'
import { CommandKey, KeyGrid, PaletteKey } from './palette-keys'
import { LineKeys } from './LineKeys'
import { PaletteGlyph, TupletGlyph } from './palette-glyph'
import type { SmuflName } from '@/shared/ui/smufl'

const GLYPH = 'font-sans text-3xl leading-none'
const REST = '𝄽'
const REPEAT = '𝄎'

function useShown(): ChosenValue | null {
  const value = useEditorState((state) => shownValue(state)?.value)
  const dots = useEditorState((state) => shownValue(state)?.dots ?? 0)
  const num = useEditorState((state) => shownValue(state)?.tuplet?.num)
  const numbase = useEditorState((state) => shownValue(state)?.tuplet?.numbase)
  return useMemo(() => {
    if (value === undefined) return null
    const tuplet = num === undefined || numbase === undefined ? {} : { tuplet: { num, numbase } }
    return { value, dots, ...tuplet }
  }, [value, dots, num, numbase])
}

const PAST_TOOLBAR = [0.5, 32, 64, 128] as const
const IN_GRID = '[&_[data-slot=note-value]]:text-2xl [&_[data-slot=note-value]]:translate-y-1.5'

export function ValueKeys({
  values = NOTE_VALUES,
  className,
}: {
  values?: readonly NoteValue[]
  className?: string
}) {
  const { t } = useTranslation('editor')
  return (
    <div role="group" aria-label={t('values.label')} className={cn('contents', className)}>
      {values.map((option) => (
        <CommandKey key={option} command={`score/value-${VALUE_WORDS[option]}`}>
          <span aria-hidden data-slot="note-value" className={GLYPH}>
            {VALUE_GLYPHS[option]}
          </span>
        </CommandKey>
      ))}
    </div>
  )
}

function Natural() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="currentColor">
      <rect x="8" y="2" width="1.5" height="15" />
      <rect x="14.5" y="7" width="1.5" height="15" />
      <path d="M8 9.5 16 7.5v2.6L8 12.1zM8 15.5l8-2v2.6l-8 2z" />
    </svg>
  )
}

const ACCIDENTAL_KEYS = {
  2: { command: 'score/accidental-doubleSharp', picture: <DoubleSharp /> },
  1: { command: 'score/accidental-sharp', picture: <Sharp /> },
  0: { command: 'score/accidental-natural', picture: <Natural /> },
  [-1]: { command: 'score/accidental-flat', picture: <Flat /> },
  [-2]: { command: 'score/accidental-doubleFlat', picture: <DoubleFlat /> },
  [-3]: { command: 'score/accidental-tripleFlat', picture: <TripleFlat /> },
  3: { command: 'score/accidental-tripleSharp', picture: <TripleSharp /> },
} as const satisfies Readonly<Record<Accidental, { command: CommandId; picture: ReactNode }>>

const WRITTEN_ACCIDENTALS = [0, -1, 1] as const satisfies readonly Accidental[]
const DOUBLE_ACCIDENTALS = [-2, 2, -3, 3] as const satisfies readonly Accidental[]

export function AccidentalKeys({
  accidentals = WRITTEN_ACCIDENTALS,
}: {
  accidentals?: readonly Accidental[]
}) {
  return accidentals.map((accidental) => {
    const { command, picture } = ACCIDENTAL_KEYS[accidental]
    return (
      <CommandKey key={command} command={command}>
        <span aria-hidden>{picture}</span>
      </CommandKey>
    )
  })
}

const QUARTER_PATHS: Readonly<Record<QuarterAccidental, string>> = {
  'quarter-sharp': 'M12 4v16M8 10.5l8-2M8 15.5l8-2',
  'three-quarter-sharp': 'M7 4v16M12 4v16M17 4v16M5 10.5l14-3M5 15.5l14-3',
  'quarter-flat': 'M15 3v17c-4-1-7-3-7-5.5S12 11 15 13',
  'three-quarter-flat': 'M11 3v17c-4-1-6-3-6-5.5S9 11 11 13M13 3v17c4-1 6-3 6-5.5S15 11 13 13',
}

const NATURAL_SIGNS = [
  { sign: 1, label: 'naturalSharp', path: 'M16 5v12M20 5v12M14 10.5l8-2M14 15.5l8-2' },
  { sign: -1, label: 'naturalFlat', path: 'M16 4v15c3-1 5.5-2.5 5.5-4.6S19 11 16 12.6' },
] as const satisfies readonly { sign: NaturalSign; label: string; path: string }[]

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
  return NATURAL_SIGNS.map(({ sign, label, path }, i) => (
    <PaletteKey
      key={label}
      label={t(`accidentals.${label}`)}
      pressed={carried[i] ?? false}
      disabled={!spelt}
      reason={t('reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'naturalSign', sign })}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none">
        <path d="M5 4v13l5-1.5M10 7v13L5 21.5" stroke="currentColor" strokeWidth="1.6" />
        <path d={path} stroke="currentColor" strokeWidth="1.6" />
      </svg>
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
      disabled={!spelt}
      reason={t('reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'quarterTone', accidental: kind })}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none">
        <path d={QUARTER_PATHS[kind]} stroke="currentColor" strokeWidth="1.8" />
      </svg>
    </PaletteKey>
  ))
}

const ACCIDENTAL_EM = 34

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
      disabled={!spelt}
      reason={t('reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'microtone', accidental: kind })}
    >
      <PaletteGlyph smufl={MICROTONE_GLYPHS[kind]} em={ACCIDENTAL_EM} />
    </PaletteKey>
  ))
}

const Head = ({ cx, cy, soft = false }: { cx: number; cy: number; soft?: boolean }) => (
  <ellipse
    cx={cx}
    cy={cy}
    rx="4"
    ry="2.8"
    opacity={soft ? 0.45 : 1}
    transform={`rotate(-20 ${cx} ${cy})`}
  />
)

const NOTE_HEAD = <Head cx={7} cy={17} />
const NOTE_STEM = <rect x="10.4" y="4" width="1.4" height="13" />

function ToolIcon({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
      {children}
    </svg>
  )
}

function Stroke({ d }: { d: string }) {
  return (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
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
  children,
}: {
  command: CommandId
  label: string
  options: readonly CornerOption<K>[]
  chosen: K
  onChoose: (key: K) => void
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const key = useRef<Element | null>(null)
  const { state, reason, run } = useCommand(command)
  const disabled = !state.enabled
  const press = useLongPress({
    onLongPress: () => {
      if (!disabled) setOpen(true)
    },
    onTap: () => run(hasFinePointer() ? 'pointer' : 'touch'),
  })
  const openFrom = (event: { readonly currentTarget: Element; preventDefault: () => void }) => {
    event.preventDefault()
    if (disabled) return
    key.current = event.currentTarget
    setOpen(true)
  }
  return (
    <>
      <PaletteKey
        label={label}
        command={command}
        {...(state.checked === undefined ? {} : { pressed: state.checked })}
        disabled={disabled}
        reason={reason}
        onClick={press.onClick}
        onPointerDown={(event) => {
          key.current = event.currentTarget
          press.onPointerDown(event)
        }}
        onPointerMove={press.onPointerMove}
        onPointerUp={press.onPointerUp}
        onPointerLeave={press.onPointerLeave}
        onPointerCancel={press.onPointerCancel}
        onContextMenu={openFrom}
        onKeyDown={(event) => {
          if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return
          event.stopPropagation()
          openFrom(event)
        }}
      >
        {children}
        <svg aria-hidden viewBox="0 0 6 6" className="absolute end-1 bottom-1 size-1.5!">
          <path d="M6 0V6H0Z" fill="currentColor" />
        </svg>
      </PaletteKey>
      <DropdownMenu open={open && !disabled} onOpenChange={setOpen} modal={false}>
        <DropdownMenuContent anchor={key} side="right" align="start" className="w-auto min-w-48">
          <DropdownMenuRadioGroup
            aria-label={label}
            value={chosen}
            onValueChange={(value: K) => onChoose(value)}
          >
            {options.map((option) => (
              <DropdownMenuRadioItem key={option.key} value={option.key}>
                {option.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}

function SelectKey() {
  return (
    <CommandKey command="score/select-tool">
      <MousePointer2 aria-hidden className="size-6" />
    </CommandKey>
  )
}

function StartInputKey() {
  return (
    <CommandKey command="score/note-input">
      <ToolIcon>
        {NOTE_HEAD}
        {NOTE_STEM}
        <Stroke d="M18 13v7m-3.5-3.5h7" />
      </ToolIcon>
    </CommandKey>
  )
}

function PitchFirstKey() {
  return (
    <CommandKey command="score/pitch-first">
      <ToolIcon>
        <Head cx={13} cy={17} />
        <rect x="16.4" y="4" width="1.4" height="13" />
        <Stroke d="M5 4v15M2.5 6.5 5 4l2.5 2.5m-5 10L5 19l2.5-2.5" />
      </ToolIcon>
    </CommandKey>
  )
}

function ChordsKey() {
  return (
    <CommandKey command="score/chord-input">
      <StackedNotes />
    </CommandKey>
  )
}

function InsertKey() {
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
    >
      <ToolIcon>
        <Stroke d="M4 3v18M4 12h5" />
        <Head cx={14} cy={17} />
        <rect x="17.4" y="4" width="1.4" height="13" />
      </ToolIcon>
    </CornerKey>
  )
}

function LockDurationKey() {
  return (
    <CommandKey command="score/lock-duration">
      <Lock aria-hidden className="size-6" />
    </CommandKey>
  )
}

function ForceDurationKey() {
  return (
    <CommandKey command="score/force-input">
      <ToolIcon>
        <Head cx={12} cy={17} />
        <rect x="15.4" y="7" width="1.4" height="10" />
        <Stroke d="M5 4h14M5 4v4M19 4v4" />
      </ToolIcon>
    </CommandKey>
  )
}

const VOICE_COMMANDS = [
  'score/new-voice',
  'score/new-slash-voice',
  'score/next-voice',
] as const satisfies readonly CommandId[]
type VoiceCommand = (typeof VOICE_COMMANDS)[number]

function CreateVoiceKey() {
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
    >
      <ToolIcon>
        <Head cx={6} cy={18} soft />
        <rect x="9.4" y="5" width="1.4" height="13" opacity="0.45" />
        <Head cx={13} cy={12} />
        <rect x="16.4" y="1.5" width="1.4" height="10.5" />
        <Stroke d="M20 16v6m-3-3h6" />
      </ToolIcon>
    </CornerKey>
  )
}

function ToolboxKeys() {
  const bar = use(ToolbarHere)
  return (
    <>
      <SelectKey />
      <StartInputKey />
      {hasFinePointer() ? null : <AddOnDragKey />}
      <PitchFirstKey />
      <ChordsKey />
      <InsertKey />
      <LockDurationKey />
      <ForceDurationKey />
      <CreateVoiceKey />
      {bar ? null : <DotKey />}
      {bar ? null : <RestKey />}
      <TupletsKey upright />
      <GraceKey />
      {bar ? null : <TieKey />}
      <ScissorsKey />
    </>
  )
}

function AddOnDragKey() {
  return (
    <CommandKey command="score/add-on-drag">
      <Pointer aria-hidden className="size-6" />
    </CommandKey>
  )
}

export function KeyAccidentalKeys() {
  return (
    <>
      <AccidentalKeys accidentals={DOUBLE_ACCIDENTALS} />
      <NaturalSignKeys />
      <QuarterToneKeys />
      <MicrotoneKeys />
    </>
  )
}

export function VoiceKey() {
  return (
    <CommandKey command="score/next-voice">
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
        <Head cx={10} cy={8.5} />
        <rect x="13.4" y="1.5" width="1.4" height="7" />
        <Head cx={14} cy={15.5} soft />
        <rect x="10.1" y="15.5" width="1.4" height="7" opacity="0.45" />
      </svg>
    </CommandKey>
  )
}

function NoteBar() {
  const onStaff = useEditorState((state) => state.layer !== 'chords')
  const toolbar = use(ToolbarHere)
  return (
    <>
      <ValueKeys {...(toolbar ? { values: PAST_TOOLBAR, className: IN_GRID } : {})} />
      {onStaff ? <FlagKey flag="cue" /> : null}
      {onStaff ? <FlagKey flag="laissezVibrer" /> : null}
      {onStaff ? <FlagKey flag="forced" /> : null}
      {onStaff ? <FlagKey flag="mute" /> : null}
      {onStaff ? <SpanFlagKey flag="dashed" /> : null}
      {onStaff ? <FlagKey flag="tieDashed" /> : null}
      {onStaff ? <SpanFlagKey flag="niente" /> : null}
      {onStaff ? <FlagKey flag="fingerCautionary" /> : null}
      {onStaff ? <FlagKey flag="trillUpper" /> : null}
      {onStaff ? <MeetNextKeys /> : null}
      {onStaff ? (
        <CommandKey command="score/repeat">
          <span aria-hidden className={GLYPH}>
            {REPEAT}
          </span>
        </CommandKey>
      ) : null}
      {toolbar ? null : <AccidentalKeys />}
    </>
  )
}

export function RespellKey() {
  return (
    <CommandKey command="score/respell">
      <span aria-hidden className="flex items-center [&_svg]:size-3.5">
        <Flat />
        <ArrowLeftRight className="size-3!" strokeWidth={2.5} />
        <Sharp />
      </span>
    </CommandKey>
  )
}

function CourtesyKey() {
  return (
    <CommandKey command="score/courtesy">
      <span
        aria-hidden
        className="flex items-center font-serif text-lg leading-none [&_svg]:size-4"
      >
        (<Sharp />)
      </span>
    </CommandKey>
  )
}

export function ScissorsKey() {
  return (
    <CommandKey command="score/scissors">
      <Scissors aria-hidden className="size-6" />
    </CommandKey>
  )
}

function MeetNextKeys() {
  const drawn = (path: string) => (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  )
  return (
    <>
      <CommandKey command="score/extend-to-next">
        {drawn('M3 12h13M13 8l4 4-4 4M20 5v14')}
      </CommandKey>
      <CommandKey command="score/shorten-to-next">
        {drawn('M3 12h8M8 8l4 4-4 4M14 5v14M17 12h4')}
      </CommandKey>
    </>
  )
}

function RemoveAccidentalsKey() {
  return (
    <CommandKey command="score/remove-accidentals">
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 5v12M13 4v12M6 10l10-2M6 15l10-2M4 20L20 4" />
      </svg>
    </CommandKey>
  )
}

export function DotKey() {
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
    >
      <span aria-hidden data-slot="note-value" className={GLYPH}>
        {VALUE_GLYPHS[4]}
        {'.'.repeat(dotting)}
      </span>
    </CornerKey>
  )
}

export function TieKey() {
  return (
    <CommandKey command="score/tie">
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="size-6"
      >
        <path d="M3 10 C8 16 16 16 21 10" />
      </svg>
    </CommandKey>
  )
}

export function RestKey() {
  return (
    <CommandKey command="score/rest-input">
      <span aria-hidden className={GLYPH}>
        {REST}
      </span>
    </CommandKey>
  )
}

export function NoteKeys() {
  return (
    <KeyGrid>
      <ToolboxKeys />
      <NoteBar />
    </KeyGrid>
  )
}

export function TupletKey({ num }: { num: TupletCount }) {
  return (
    <CommandKey command={`score/tuplet-${num}`}>
      <TupletGlyph num={num} />
    </CommandKey>
  )
}

export function TupletsKey({ upright = false }: { upright?: boolean }) {
  const { t } = useTranslation('editor')
  const compound = useEditorState((state) => isCompound(state.draft.meter))
  const on = useShown()?.tuplet !== undefined
  const label = t('palette.groups.tuplets')
  return (
    <Popover>
      <PopoverTrigger
        render={
          <PaletteKey label={label} pressed={on} {...(upright ? {} : { span: 'wide' as const })}>
            {upright ? (
              <TupletGlyph num={compound ? 2 : 3} />
            ) : (
              <span aria-hidden className="flex items-center gap-0.5">
                <TupletGlyph num={compound ? 2 : 3} />
                <ChevronDown className="size-3.5!" strokeWidth={2.5} />
              </span>
            )}
          </PaletteKey>
        }
      />
      <PopoverContent
        aria-label={label}
        side={upright ? 'right' : 'top'}
        className="w-72 max-w-[calc(100vw-2rem)] p-3"
      >
        <PaletteFormContext value="grid">
          <KeyGrid label={label} fit>
            {TUPLET_COUNTS.map((num) => (
              <TupletKey key={num} num={num} />
            ))}
            <FieldKey field="tuplet" />
          </KeyGrid>
        </PaletteFormContext>
      </PopoverContent>
    </Popover>
  )
}

function StackedNotes() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
      <ellipse cx="9" cy="18" rx="4" ry="2.8" transform="rotate(-20 9 18)" />
      <ellipse cx="9" cy="12.5" rx="4" ry="2.8" transform="rotate(-20 9 12.5)" />
      <ellipse cx="9" cy="7" rx="4" ry="2.8" opacity="0.45" transform="rotate(-20 9 7)" />
      <rect x="12.4" y="2" width="1.4" height="16" />
    </svg>
  )
}

function Sharp() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="currentColor">
      <rect x="8.5" y="3" width="1.4" height="18" />
      <rect x="14.1" y="2" width="1.4" height="18" />
      <path d="M5 9.6 19 6.6v2.8L5 12.4zM5 15.6l14-3v2.8L5 18.4z" />
    </svg>
  )
}

function DoubleSharp() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="currentColor">
      <path d="M6 6h3.6l2.4 2.4L14.4 6H18v3.6L15.6 12l2.4 2.4V18h-3.6L12 15.6 9.6 18H6v-3.6L8.4 12 6 9.6z" />
    </svg>
  )
}

function DoubleFlat() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="currentColor">
      <rect x="3" y="2" width="1.5" height="20" />
      <path d="M4.5 21.5c3.6-2.6 7.2-5.4 6.6-8.6-.5-2.4-3.2-2.5-6.6.6v1.9c2.4-2.2 4.2-2.4 4.5-.9.3 1.8-1.8 4-4.5 6z" />
      <rect x="12" y="2" width="1.5" height="20" />
      <path d="M13.5 21.5c3.6-2.6 7.2-5.4 6.6-8.6-.5-2.4-3.2-2.5-6.6.6v1.9c2.4-2.2 4.2-2.4 4.5-.9.3 1.8-1.8 4-4.5 6z" />
    </svg>
  )
}

function TripleSharp() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="currentColor">
      <rect x="3.6" y="5" width="1" height="13" />
      <rect x="7.6" y="4.3" width="1" height="13" />
      <path d="M1.5 9.4 10.5 7.4v2L1.5 11.4zM1.5 13.6l9-2v2l-9 2z" />
      <path d="M13 7.5h3l2 2 2-2h3v3l-2 2 2 2v3h-3l-2-2-2 2h-3v-3l2-2-2-2z" />
    </svg>
  )
}

function TripleFlat() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="currentColor">
      {[1.5, 8.5, 15.5].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect y="3" width="1.2" height="18" />
          <path d="M1.2 20.6c2.8-2.2 5.6-4.6 5.1-7.3-.4-2-2.5-2.1-5.1.5v1.6c1.9-1.8 3.3-2 3.5-.8.3 1.5-1.4 3.4-3.5 5.1z" />
        </g>
      ))}
    </svg>
  )
}

function Flat() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="currentColor">
      <rect x="7" y="2" width="1.6" height="20" />
      <path d="M8.6 21.5c4.5-2.6 9-5.4 8.3-8.6-.6-2.4-4-2.5-8.3.6v1.9c3-2.2 5.3-2.4 5.6-.9.4 1.8-2.3 4-5.6 6z" />
    </svg>
  )
}

function Move({ up, by }: { up: boolean; by: 'half' | 'step' | 'octave' }) {
  const Arrow = up ? ArrowUp : ArrowDown
  return (
    <span aria-hidden className="flex items-center gap-px leading-none">
      <Arrow className={by === 'octave' ? 'size-3.5' : 'size-4'} strokeWidth={2.5} />
      {by === 'half' ? (
        up ? (
          <Sharp />
        ) : (
          <Flat />
        )
      ) : by === 'step' ? (
        <svg viewBox="0 0 24 24" className="size-6" fill="currentColor">
          <ellipse
            cx="7"
            cy={up ? 16 : 9}
            rx="4"
            ry="2.8"
            transform={`rotate(-20 7 ${up ? 16 : 9})`}
          />
          <ellipse
            cx="17"
            cy={up ? 9 : 16}
            rx="4"
            ry="2.8"
            transform={`rotate(-20 17 ${up ? 9 : 16})`}
          />
        </svg>
      ) : (
        <span className="font-display text-sm leading-none font-bold italic">8ve</span>
      )}
    </span>
  )
}

const GRACE_GLYPHS = {
  appoggiatura: 'graceNoteAppoggiaturaStemUp',
  acciaccatura: 'graceNoteAcciaccaturaStemUp',
} as const satisfies Readonly<Record<GraceKind, SmuflName>>

const GRACE_KINDS = ['acciaccatura', 'appoggiatura'] as const satisfies readonly GraceKind[]

export function GraceKey() {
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
    >
      <PaletteGlyph smufl={GRACE_GLYPHS[kind]} />
    </CornerKey>
  )
}

function StemGlyph({ up }: { up: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6">
      <ellipse
        cx="11"
        cy={up ? 17 : 7}
        rx="4.2"
        ry="3"
        transform={`rotate(-20 11 ${up ? 17 : 7})`}
        fill="currentColor"
      />
      <path
        d={up ? 'M14.6 16V3' : 'M7.4 8v13'}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

function StemKeys() {
  return (['up', 'down'] as const).map((side) => (
    <CommandKey key={side} command={`score/stem-${side}`}>
      <StemGlyph up={side === 'up'} />
    </CommandKey>
  ))
}

function CrossKeys() {
  return (['above', 'below'] as const).map((to) => (
    <CommandKey key={to} command={to === 'above' ? 'score/cross-up' : 'score/cross-down'}>
      <CrossIcon up={to === 'above'} />
    </CommandKey>
  ))
}

function BeamKeys() {
  return [
    <CommandKey command="score/beam-auto" key="auto">
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        <path
          d="M3 18.5a2.6 1.9 -20 1 0 5.2 -1a2.6 1.9 -20 1 0 -5.2 1z M13 18.5a2.6 1.9 -20 1 0 5.2 -1a2.6 1.9 -20 1 0 -5.2 1z"
          fill="currentColor"
          stroke="none"
        />
        <path d="M8.2 17V5.5 M18.2 17V5.5" />
        <path d="M8.2 5.5h2.4 M12.2 5.5h2.4 M16.2 5.5h2" strokeWidth="2.4" />
      </svg>
    </CommandKey>,
    ...BEAM_MARKS.map((beam) => (
      <CommandKey command={`score/beam-${beam}`} key={beam}>
        <BeamIcon beam={beam} />
      </CommandKey>
    )),
    <FlagKey key="featherAccel" flag="featherAccel" />,
    <FlagKey key="featherRit" flag="featherRit" />,
    <FlagKey key="beamCentred" flag="beamCentred" />,
    <FlagKey key="beamletLeft" flag="beamletLeft" />,
    <FlagKey key="beamletRight" flag="beamletRight" />,
  ]
}

function RegroupKey() {
  return (
    <CommandKey command="score/regroup">
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
        <Head cx={5.5} cy={18} />
        <rect x="8.6" y="7" width="1.4" height="11" />
        <Head cx={14} cy={18} />
        <rect x="17.1" y="7" width="1.4" height="11" />
        <path d="M8.6 7h9.9v2.6H8.6z" />
        <path
          d="M6 4.5a6 6 0 0 1 10.5-1.2M17 1v2.6h-2.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </CommandKey>
  )
}

const HEAD_PATHS: Readonly<Record<Notehead, ReactNode>> = {
  cross: <path d="M5.5 14.5l7 7m0-7l-7 7" stroke="currentColor" strokeWidth="1.8" />,
  diamond: (
    <path d="M9 14l3.5 4-3.5 4-3.5-4z" fill="none" stroke="currentColor" strokeWidth="1.6" />
  ),
  slash: <path d="M4.5 21.5l9-7" stroke="currentColor" strokeWidth="3" />,
  triangle: <path d="M9 14.2l4 7.3H5z" />,
  square: <path d="M5.5 14.5h7v7h-7z" />,
  bracketed: (
    <>
      <Head cx={9} cy={18} />
      <path
        d="M3.6 13.2q-2.2 4.8 0 9.6M15.2 13.2q2.2 4.8 0 9.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </>
  ),
}

function HeadGlyph({ head }: { head: Notehead | null }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
      {head ? HEAD_PATHS[head] : <Head cx={9} cy={18} />}
      <rect x="12.1" y="3" width="1.4" height="15" />
    </svg>
  )
}

const FLAG_ICON: Record<NoteFlag, ReactNode> = {
  dynamicVoice: (
    <text
      x="12"
      y="16"
      textAnchor="middle"
      fontSize="11"
      fontStyle="italic"
      fontWeight="700"
      fill="currentColor"
    >
      p²
    </text>
  ),
  dynamicLinked: (
    <path
      d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  ),
  dynamicEditorial: (
    <text
      x="12"
      y="16"
      textAnchor="middle"
      fontSize="12"
      fontStyle="italic"
      fontWeight="700"
      fill="currentColor"
    >
      (p)
    </text>
  ),
  tupletNoNumber: (
    <>
      <path d="M4 10V7h6M14 7h6v3" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 4l4 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  tupletNoBracket: (
    <>
      <text
        x="12"
        y="12"
        textAnchor="middle"
        fontSize="10"
        fontStyle="italic"
        fontWeight="700"
        fill="currentColor"
      >
        3
      </text>
      <path d="M4 16h16" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
    </>
  ),
  trillUpper: (
    <>
      <text
        x="7"
        y="13"
        textAnchor="middle"
        fontSize="10"
        fontStyle="italic"
        fontWeight="700"
        fill="currentColor"
      >
        tr
      </text>
      <path
        d="M13 18l3-6 3 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  fingerCautionary: (
    <>
      <path
        d="M7 4c-3 4-3 12 0 16M17 4c3 4 3 12 0 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <text x="12" y="16.5" textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor">
        3
      </text>
    </>
  ),
  tieDashed: (
    <>
      <ellipse cx="6" cy="16" rx="2.4" ry="1.8" transform="rotate(-20 6 16)" />
      <ellipse cx="18" cy="16" rx="2.4" ry="1.8" transform="rotate(-20 18 16)" />
      <path
        d="M7 12.5c3-2.5 7-2.5 10 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeDasharray="2.2 1.8"
        strokeLinecap="round"
      />
    </>
  ),
  beamletLeft: (
    <path
      d="M4 8L20 8M6 8V19M18 8V19M11 12L18 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  ),
  beamletRight: (
    <path
      d="M4 8L20 8M6 8V19M18 8V19M6 12L13 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  ),
  beamCentred: (
    <path
      d="M4 12L20 12M6 12V5M11 12V19M15 12V6M19 12V18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  ),
  featherAccel: (
    <path
      d="M4 18V7M20 18V4M4 7L20 4M4 7.5L20 8M4 8L20 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  ),
  featherRit: (
    <path
      d="M4 18V4M20 18V7M4 4L20 7M4 8L20 7.5M4 12L20 8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  ),
  uncautioned: (
    <path
      d="M7 5c-3 4-3 10 0 14M17 5c3 4 3 10 0 14M10.5 7v10M13.5 6.5v10M8.5 10.5l7-1.5M8.5 14.5l7-1.5M4 20L20 4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  noStem: (
    <>
      <ellipse cx="9" cy="17" rx="2.6" ry="1.9" transform="rotate(-20 9 17)" />
      <path
        d="M11.4 15V4M7 5l9 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </>
  ),
  noAccid: (
    <path
      d="M9.5 4v16M14.5 3.5v16M6.5 10l11-2.5M6.5 15l11-2.5M4 20L20 4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  ),
  noHead: (
    <>
      <ellipse
        cx="9"
        cy="17"
        rx="2.6"
        ry="1.9"
        transform="rotate(-20 9 17)"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeDasharray="1.5 1.5"
      />
      <rect x="10.8" y="4" width="1.2" height="12" />
    </>
  ),
  mute: (
    <>
      <ellipse cx="8" cy="17" rx="2.6" ry="1.9" transform="rotate(-20 8 17)" />
      <rect x="9.7" y="5" width="1.2" height="12" />
      <path
        d="M14 9l6 6M20 9l-6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </>
  ),
  cue: (
    <>
      <ellipse cx="11" cy="17" rx="2.4" ry="1.7" transform="rotate(-20 11 17)" />
      <rect x="12.6" y="9" width="1.1" height="8" />
    </>
  ),
  laissezVibrer: (
    <>
      <path d="M4.1 17.6c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3Z" />
      <rect x="12.75" y="2.5" width="1.1" height="12.7" />
      <path
        d="M15.5 18.8c1.6 1.2 3.6 1.2 5.5-.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </>
  ),
  forced: (
    <>
      <path d="M5.2 19.1c-.5-1.1.6-2.4 2.3-3s3.3-.2 3.8.9-.6 2.4-2.3 3-3.3.2-3.8-.9Z" />
      <rect x="10.5" y="5" width="1.4" height="13.6" />
      <path
        d="M15 4h5M15 4v16h5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
}

const SPAN_FLAG_ICON: Record<SpanFlag, ReactNode> = {
  dashed: (
    <path
      d="M4 15c4-6 12-6 16 0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeDasharray="2.6 2"
      strokeLinecap="round"
    />
  ),
  niente: (
    <>
      <circle cx="5.5" cy="12" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 12L20 7M8 12L20 17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </>
  ),
  words: (
    <>
      <text x="7" y="13" textAnchor="middle" fontSize="8" fontStyle="italic" fill="currentColor">
        cr.
      </text>
      <path d="M13 11h2M17 11h2M21 11h1" stroke="currentColor" strokeWidth="1.5" />
    </>
  ),
  pocoAPoco: (
    <text textAnchor="middle" fontSize="7.5" fontStyle="italic" fill="currentColor">
      <tspan x="12" y="10.5">
        poco
      </tspan>
      <tspan x="12" y="19">
        a poco
      </tspan>
    </text>
  ),
  poco: (
    <text x="12" y="15" textAnchor="middle" fontSize="9" fontStyle="italic" fill="currentColor">
      poco
    </text>
  ),
  molto: (
    <text x="12" y="15" textAnchor="middle" fontSize="8.5" fontStyle="italic" fill="currentColor">
      molto
    </text>
  ),
}

function FlagKey({ flag }: { flag: NoteFlag }) {
  return (
    <CommandKey command={`score/flag-${flag}`}>
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
        {FLAG_ICON[flag]}
      </svg>
    </CommandKey>
  )
}

export function SpanFlagKey({ flag }: { flag: SpanFlag }) {
  return (
    <CommandKey command={`score/span-flag-${flag}`}>
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
        {SPAN_FLAG_ICON[flag]}
      </svg>
    </CommandKey>
  )
}

function NoteheadKey({ head }: { head: Notehead | null }) {
  return (
    <CommandKey command={`score/notehead-${head ?? 'normal'}`}>
      <HeadGlyph head={head} />
    </CommandKey>
  )
}

function RhythmSlashKey() {
  return (
    <CommandKey command="score/rhythm-slash">
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
        <path d="M4 18l4-6h2l-4 6zM13 18l4-6h2l-4 6z" />
        <path d="M9.3 12.6V3h1v9zM18.3 12.6V3h1v9zM9.3 3h10v2h-10z" />
      </svg>
    </CommandKey>
  )
}

function NoteheadsKey() {
  const { t } = useTranslation('editor')
  const head = useEditorState((state) => headOf(state))
  const label = t('noteheads.label')
  return (
    <Popover>
      <PopoverTrigger
        render={
          <PaletteKey label={label} pressed={Boolean(head)} span="wide">
            <span aria-hidden className="flex items-center gap-0.5">
              <HeadGlyph head={head ?? 'cross'} />
              <ChevronDown className="size-3.5!" strokeWidth={2.5} />
            </span>
          </PaletteKey>
        }
      />
      <PopoverContent aria-label={label} side="top" className="w-72 max-w-[calc(100vw-2rem)] p-3">
        <PaletteFormContext value="grid">
          <KeyGrid label={label} fit>
            <NoteheadKey head={null} />
            {NOTEHEADS.map((each) => (
              <NoteheadKey key={each} head={each} />
            ))}
          </KeyGrid>
        </PaletteFormContext>
      </PopoverContent>
    </Popover>
  )
}

function TransformKeys() {
  return (
    <>
      <CommandKey command="score/retrograde">
        <ArrowLeftRight aria-hidden className="size-6" />
      </CommandKey>
      <CommandKey command="score/invert">
        <ArrowUpDown aria-hidden className="size-6" />
      </CommandKey>
      <CommandKey command="score/rotate-left">
        <RotateCw aria-hidden className="size-6" />
      </CommandKey>
      <CommandKey command="score/transform-scale">
        <Shuffle aria-hidden className="size-6" />
      </CommandKey>
      <CommandKey command="score/map-pitches">
        <Replace aria-hidden className="size-6" />
      </CommandKey>
      <CommandKey command="score/halve">
        <span aria-hidden className="font-display text-lg leading-none">
          ♩÷2
        </span>
      </CommandKey>
      <CommandKey command="score/double">
        <span aria-hidden className="font-display text-lg leading-none">
          ♩×2
        </span>
      </CommandKey>
      <CommandKey command="score/explode">
        <Split aria-hidden className="size-6" />
      </CommandKey>
      <CommandKey command="score/implode">
        <Merge aria-hidden className="size-6" />
      </CommandKey>
    </>
  )
}

function BeamIcon({ beam }: { beam: BeamMark }) {
  if (beam === 'start' || beam === 'secondary')
    return (
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
        <Head cx={7.5} cy={18} />
        <rect x="10.6" y="4" width="1.4" height="14" />
        <Head cx={17} cy={18} />
        <rect x="20.1" y="4" width="1.4" height="14" />
        <path d="M10.6 4h10.9v3H10.6z" />
        {beam === 'secondary' ? (
          <path d="M10.6 9h4v2.6h-4zM17.5 9h4v2.6h-4z" />
        ) : (
          <rect x="2" y="3" width="1.6" height="18" />
        )}
      </svg>
    )
  const joined = beam === 'join'
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
      <Head cx={joined ? 5.5 : 9} cy={18} />
      <rect x={joined ? 8.6 : 12.1} y="4" width="1.4" height="14" />
      {joined ? (
        <>
          <Head cx={16} cy={18} />
          <rect x="19.1" y="4" width="1.4" height="14" />
          <path d="M8.6 4h11.9v3H8.6z" />
        </>
      ) : (
        <path
          d="M12.8 4c0 3.5 5 4.5 4.6 9"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}

function CrossIcon({ up }: { up: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
      <rect x="2" y={up ? 2.8 : 19.8} width="20" height="1.4" rx="0.7" />
      <Head cx={8} cy={up ? 17.5 : 9.5} />
      <rect x="11.4" y={up ? 9 : 2.5} width="1.4" height={up ? 8 : 6.5} />
      <path
        d={up ? 'M18 15V6m-2.5 2.5L18 6l2.5 2.5' : 'M18 9v9m-2.5-2.5L18 18l2.5-2.5'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const PITCH_MOVES = [
  { by: 'step', up: 'score/step-up', down: 'score/step-down' },
  { by: 'half', up: 'score/semitone-up', down: 'score/semitone-down' },
  { by: 'octave', up: 'score/octave-up', down: 'score/octave-down' },
] as const satisfies readonly { by: 'half' | 'step' | 'octave'; up: CommandId; down: CommandId }[]

export function PitchKeys() {
  return (
    <KeyGrid>
      <KeyAccidentalKeys />
      {use(ToolbarHere) ? null : <RespellKey />}
      <CourtesyKey />
      <RemoveAccidentalsKey />
      <FlagKey flag="uncautioned" />
      {PITCH_MOVES.flatMap(({ by, up, down }) => [
        <CommandKey key={up} command={up}>
          <Move up by={by} />
        </CommandKey>,
        <CommandKey key={down} command={down}>
          <Move up={false} by={by} />
        </CommandKey>,
      ])}
      <FieldKey field="interval" />
      <FieldKey field="moveBy" />
      <CrossKeys />
      <StemKeys />
      <LineKeys lines={['8va', '8vb', '15ma', '15mb', '22ma', '22mb']} />
      <BeamKeys />
      <RegroupKey />
      <TransformKeys />
      <NoteheadsKey />
      <RhythmSlashKey />
    </KeyGrid>
  )
}
