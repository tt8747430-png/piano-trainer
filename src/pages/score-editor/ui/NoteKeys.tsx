import type { ReactNode } from 'react'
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
import { use, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { FieldKey } from './FieldKey'
import { hasFinePointer, useLongPress } from '@/shared/lib'
import {
  beamedAs,
  beamMarked,
  flippable,
  canExplode,
  canImplode,
  canScale,
  flagApplies,
  spanFlagApplies,
  spanFlaggedAs,
  type SpanFlag,
  flaggedAs,
  type NoteFlag,
  headOf,
  canTie,
  carriesAccidental,
  carriesAccidentals,
  canSplit,
  canMeetNext,
  carriesQuarterTone,
  carriesMicrotone,
  carriesNaturalSign,
  type NaturalSign,
  rotatable,
  chordToRespell,
  chosenNotes,
  spellNotes,
  spellNotesAcross,
  DOT_COUNTS,
  INSERT_SCOPES,
  selectionSpan,
  shownValue,
  takesDot,
  takesTuplet,
  TUPLET_WORDS,
  type ChosenValue,
  type GraceKind,
} from '@/features/edit-score'
import { isHandLayer } from '@/entities/piece'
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
import {
  NOTE_VALUES,
  ticksOf,
  TUPLET_COUNTS,
  type NoteValue,
  type TupletCount,
} from '@/shared/lib/notation'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/shared/ui/primitives/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/primitives/popover'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { VALUE_GLYPHS, VALUE_WORDS } from '../model/value-words'
import { toolCaps, type Tool } from '../model/shortcuts'
import { useEditorKeys } from '../model/use-editor-keys'
import { PaletteFormContext, ToolbarHere } from './palette-form'
import { KeyGrid, PaletteKey } from './palette-keys'
import { LineKeys } from './LineKeys'
import { PaletteGlyph, TupletGlyph } from './palette-glyph'
import type { SmuflName } from '@/shared/ui/smufl'
import { MapPitchesDialog } from './MapPitchesDialog'
import { TransformScaleDialog } from './TransformScaleDialog'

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

const VALUE_TOOLS: Readonly<Partial<Record<number, Tool>>> = {
  0.5: 'breve',
  1: 'whole',
  2: 'half',
  4: 'quarter',
  8: 'eighth',
  16: 'sixteenth',
  32: 'thirtySecond',
  64: 'sixtyFourth',
  128: 'hundredTwentyEighth',
}

const PAST_TOOLBAR = [0.5, 32, 64, 128] as const

export function ValueKeys({ values = NOTE_VALUES }: { values?: readonly NoteValue[] }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const shown = useShown()
  return (
    <div role="group" aria-label={t('values.label')} className="contents">
      {values.map((option) => (
        <PaletteKey
          key={option}
          label={t(`values.${VALUE_WORDS[option]}`)}
          tool={VALUE_TOOLS[option]}
          pressed={shown?.value === option}
          onClick={() =>
            actions.dispatch({ type: 'value', value: option, retime: !hasFinePointer() })
          }
        >
          <span aria-hidden className={GLYPH}>
            {VALUE_GLYPHS[option]}
          </span>
        </PaletteKey>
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

const WRITTEN_ACCIDENTALS = [0, -1, 1] as const satisfies readonly Accidental[]
const DOUBLE_ACCIDENTALS = [-2, 2, -3, 3] as const satisfies readonly Accidental[]

export function AccidentalKeys({
  accidentals = WRITTEN_ACCIDENTALS,
}: {
  accidentals?: readonly Accidental[]
}) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const spelt = useEditorState((state) => spellNotes(state).length > 0)
  const carried = useEditorState(
    useShallow((state) => {
      const notes = spellNotes(state)
      return accidentals.map((accidental) => carriesAccidental(notes, accidental))
    }),
  )
  const keys = {
    2: { label: t('accidentals.doubleSharp'), picture: <DoubleSharp />, tool: undefined },
    1: { label: t('accidentals.sharp'), picture: <Sharp />, tool: 'sharp' },
    0: { label: t('accidentals.natural'), picture: <Natural />, tool: 'natural' },
    [-1]: { label: t('accidentals.flat'), picture: <Flat />, tool: 'flat' },
    [-2]: { label: t('accidentals.doubleFlat'), picture: <DoubleFlat />, tool: undefined },
    [-3]: { label: t('accidentals.tripleFlat'), picture: <TripleFlat />, tool: undefined },
    3: { label: t('accidentals.tripleSharp'), picture: <TripleSharp />, tool: undefined },
  } as const
  return accidentals.map((accidental, i) => {
    const { label, picture, tool } = keys[accidental]
    return (
      <PaletteKey
        key={label}
        label={label}
        tool={tool}
        recentName={`accidental${accidental}`}
        pressed={carried[i] ?? false}
        disabled={!spelt}
        reason={t('reason.chooseNote')}
        onClick={() => actions.dispatch({ type: 'accidental', accidental })}
      >
        <span aria-hidden>{picture}</span>
      </PaletteKey>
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
  label,
  tool,
  pressed,
  disabled,
  reason,
  onTap,
  options,
  chosen,
  onChoose,
  children,
}: {
  label: string
  tool?: Tool | undefined
  pressed?: boolean | undefined
  disabled?: boolean | undefined
  reason?: string | undefined
  onTap: () => void
  options: readonly CornerOption<K>[]
  chosen: K
  onChoose: (key: K) => void
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const key = useRef<Element | null>(null)
  const press = useLongPress({
    onLongPress: () => {
      if (!disabled) setOpen(true)
    },
    onTap,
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
        tool={tool}
        pressed={pressed}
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
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const on = useEditorState((state) => !state.mouseInput)
  return (
    <PaletteKey
      label={t('toolbox.select')}
      recentName="select"
      pressed={on}
      onClick={() => actions.dispatch({ type: 'mouseInput' })}
    >
      <MousePointer2 aria-hidden className="size-6" />
    </PaletteKey>
  )
}

function StartInputKey() {
  const { t } = useTranslation(['editor', 'common'])
  const { actions } = useScoreEditorContext()
  const on = useEditorState((state) => state.caretShown)
  const label = t('toolbox.startInput')
  const keys = [...toolCaps('startInput', useEditorKeys()), '·', 'Esc']
  return (
    <PaletteKey
      label={label}
      tool="startInput"
      tip={t('common:keyTip', { label, keys: keys.join(' ') })}
      pressed={on}
      onClick={() => actions.dispatch({ type: 'noteInput' })}
    >
      <ToolIcon>
        {NOTE_HEAD}
        {NOTE_STEM}
        <Stroke d="M18 13v7m-3.5-3.5h7" />
      </ToolIcon>
    </PaletteKey>
  )
}

function PitchFirstKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const on = useEditorState((state) => state.pitchFirst)
  return (
    <PaletteKey
      label={t('toolbox.pitchFirst')}
      tool="pitchFirst"
      pressed={on}
      onClick={() => actions.dispatch({ type: 'pitchFirst' })}
    >
      <ToolIcon>
        <Head cx={13} cy={17} />
        <rect x="16.4" y="4" width="1.4" height="13" />
        <Stroke d="M5 4v15M2.5 6.5 5 4l2.5 2.5m-5 10L5 19l2.5-2.5" />
      </ToolIcon>
    </PaletteKey>
  )
}

function ChordsKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const on = useEditorState((state) => state.mode === 'chord')
  return (
    <PaletteKey
      label={t('mode.chord')}
      tool="chordInput"
      pressed={on}
      onClick={() => actions.dispatch({ type: 'mode', mode: 'chord' })}
    >
      <StackedNotes />
    </PaletteKey>
  )
}

function InsertKey() {
  const { t } = useTranslation(['editor', 'common'])
  const { actions } = useScoreEditorContext()
  const on = useEditorState((state) => state.insert)
  const scope = useEditorState((state) => state.insertScope)
  return (
    <CornerKey
      label={t('common:withNote', { label: t('mode.insert'), note: t(`toolbox.insert.${scope}`) })}
      tool="insert"
      pressed={on}
      onTap={() => actions.dispatch({ type: 'insert' })}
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
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const on = useEditorState((state) => state.mode === 'pitches')
  return (
    <PaletteKey
      label={t('mode.pitches')}
      tool="lockDuration"
      pressed={on}
      onClick={() => actions.dispatch({ type: 'mode', mode: 'pitches' })}
    >
      <Lock aria-hidden className="size-6" />
    </PaletteKey>
  )
}

function ForceDurationKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const on = useEditorState((state) => state.forceInput)
  return (
    <PaletteKey
      label={t('toolbox.forceInput')}
      tool="forceInput"
      pressed={on}
      onClick={() => actions.dispatch({ type: 'forceInput' })}
    >
      <ToolIcon>
        <Head cx={12} cy={17} />
        <rect x="15.4" y="7" width="1.4" height="10" />
        <Stroke d="M5 4h14M5 4v4M19 4v4" />
      </ToolIcon>
    </PaletteKey>
  )
}

type VoiceTool = 'voice' | 'slash' | 'next'
const VOICE_TOOLS = ['voice', 'slash', 'next'] as const satisfies readonly VoiceTool[]

function CreateVoiceKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const [kind, setKind] = useState<VoiceTool>('voice')
  const onNotes = useEditorState((state) => state.layer !== 'chords')
  const run = (each: VoiceTool) =>
    actions.dispatch(each === 'next' ? { type: 'voice' } : { type: 'voice', create: each })
  return (
    <CornerKey
      label={t(`toolbox.voice.${kind}`)}
      tool={kind === 'voice' ? 'newVoice' : kind === 'slash' ? 'newSlashVoice' : 'nextVoice'}
      disabled={!onNotes}
      reason={t('reason.staff')}
      onTap={() => run(kind)}
      options={VOICE_TOOLS.map((each) => ({ key: each, label: t(`toolbox.voice.${each}`) }))}
      chosen={kind}
      onChoose={(each) => {
        setKind(each)
        run(each)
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

export function ToolboxKeys() {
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
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const on = useEditorState((state) => state.addOnDrag)
  return (
    <PaletteKey
      label={t('addOnDrag')}
      recentName="addOnDrag"
      pressed={on}
      onClick={() => actions.dispatch({ type: 'addOnDrag' })}
    >
      <Pointer aria-hidden className="size-6" />
    </PaletteKey>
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
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const later = useEditorState((state) => state.voice > 1)
  const onNotes = useEditorState((state) => state.layer !== 'chords')
  return (
    <PaletteKey
      label={t('voice.next')}
      tool="nextVoice"
      pressed={later && onNotes}
      disabled={!onNotes}
      reason={t('reason.staff')}
      onClick={() => actions.dispatch({ type: 'voice' })}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
        <Head cx={10} cy={8.5} />
        <rect x="13.4" y="1.5" width="1.4" height="7" />
        <Head cx={14} cy={15.5} soft />
        <rect x="10.1" y="15.5" width="1.4" height="7" opacity="0.45" />
      </svg>
    </PaletteKey>
  )
}

function NoteBar() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const onStaff = useEditorState((state) => state.layer !== 'chords')
  const spelt = useEditorState((state) => spellNotes(state).length > 0)
  const toolbar = use(ToolbarHere)
  return (
    <>
      <ValueKeys values={toolbar ? PAST_TOOLBAR : NOTE_VALUES} />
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
        <PaletteKey
          label={t('repeat')}
          tool="repeat"
          disabled={!spelt}
          reason={t('reason.chooseNote')}
          onClick={() => actions.dispatch({ type: 'repeat' })}
        >
          <span aria-hidden className={GLYPH}>
            {REPEAT}
          </span>
        </PaletteKey>
      ) : null}
      {toolbar ? null : <AccidentalKeys />}
    </>
  )
}

export function RespellKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const spelt = useEditorState(
    (state) => spellNotes(state).length > 0 || chordToRespell(state) !== undefined,
  )
  return (
    <PaletteKey
      label={t('respell')}
      tool="respell"
      disabled={!spelt}
      reason={t('reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'respell' })}
    >
      <span aria-hidden className="flex items-center [&_svg]:size-3.5">
        <Flat />
        <ArrowLeftRight className="size-3!" strokeWidth={2.5} />
        <Sharp />
      </span>
    </PaletteKey>
  )
}

function CourtesyKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const bracketed = useEditorState((state) => {
    const notes = spellNotes(state)
    return notes.length === 0 ? null : notes.every((n) => n.courtesy)
  })
  return (
    <PaletteKey
      label={t('courtesy')}
      tool="courtesy"
      pressed={bracketed === true}
      disabled={bracketed === null}
      reason={t('reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'courtesy' })}
    >
      <span
        aria-hidden
        className="flex items-center font-serif text-lg leading-none [&_svg]:size-4"
      >
        (<Sharp />)
      </span>
    </PaletteKey>
  )
}

function ScissorsKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const splits = useEditorState((state) =>
    canSplit(spellNotes(state), ticksOf(state.value, state.draft.meter)),
  )
  return (
    <PaletteKey
      label={t('scissors')}
      tool="scissors"
      disabled={!splits}
      reason={t('reason.nothingToSplit')}
      onClick={() => actions.dispatch({ type: 'scissors' })}
    >
      <Scissors aria-hidden className="size-6" />
    </PaletteKey>
  )
}

function MeetNextKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const [extendable, shortenable] = useEditorState(
    useShallow((state) =>
      state.layer === 'chords'
        ? [false, false]
        : [
            canMeetNext(state.draft, state.layer, spellNotes(state), 'extend'),
            canMeetNext(state.draft, state.layer, spellNotes(state), 'shorten'),
          ],
    ),
  )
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
      <PaletteKey
        label={t('extendToNext')}
        disabled={!extendable}
        reason={t('reason.nothingToMeet')}
        onClick={() => actions.dispatch({ type: 'meetNext', fit: 'extend' })}
      >
        {drawn('M3 12h13M13 8l4 4-4 4M20 5v14')}
      </PaletteKey>
      <PaletteKey
        label={t('shortenToNext')}
        disabled={!shortenable}
        reason={t('reason.nothingToMeet')}
        onClick={() => actions.dispatch({ type: 'meetNext', fit: 'shorten' })}
      >
        {drawn('M3 12h8M8 8l4 4-4 4M14 5v14M17 12h4')}
      </PaletteKey>
    </>
  )
}

function RemoveAccidentalsKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const carried = useEditorState((state) => carriesAccidentals(state.draft, spellNotes(state)))
  return (
    <PaletteKey
      label={t('removeAccidentals')}
      disabled={!carried}
      reason={t('reason.noAccidentals')}
      onClick={() => actions.dispatch({ type: 'removeAccidentals' })}
    >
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
    </PaletteKey>
  )
}

export function DotKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const shown = useShown()
  const dotting = useEditorState((state) => state.dotting)
  const dottable = useEditorState((state) =>
    takesDot((shownValue(state) ?? state.value).value, state.draft.meter, state.dotting),
  )
  return (
    <CornerKey
      label={t('toolbox.dottedCount', { count: dotting })}
      tool="dot"
      pressed={(shown?.dots ?? 0) > 0}
      disabled={!dottable}
      reason={t('reason.noDot')}
      onTap={() => actions.dispatch({ type: 'dot' })}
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
      <span aria-hidden className={GLYPH}>
        {VALUE_GLYPHS[4]}
        {'.'.repeat(dotting)}
      </span>
    </CornerKey>
  )
}

export function TieKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const tieable = useEditorState(
    (state) =>
      state.layer !== 'chords' &&
      canTie(
        state.draft,
        state.layer,
        state.selection ? selectionSpan(state.selection) : state.caret,
      ),
  )
  return (
    <PaletteKey
      label={t('marks.tie')}
      tool="tie"
      disabled={!tieable}
      reason={t('reason.noTie')}
      onClick={() => actions.dispatch({ type: 'tie' })}
    >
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
    </PaletteKey>
  )
}

export function RestKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const on = useEditorState((state) => state.restInput)
  return (
    <PaletteKey
      label={t('rest')}
      tool="restInput"
      pressed={on}
      onClick={() => actions.dispatch({ type: 'restInput' })}
    >
      <span aria-hidden className={GLYPH}>
        {REST}
      </span>
    </PaletteKey>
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
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const shown = useShown()
  const meter = useEditorState((state) => state.draft.meter)
  const value = useEditorState((state) => (shownValue(state) ?? state.value).value)
  const takes = takesTuplet(value, num, meter)
  return (
    <PaletteKey
      disabled={!takes}
      reason={t('reason.noTuplet')}
      label={t(`tuplets.${TUPLET_WORDS[num]}`)}
      tool={num === 9 ? undefined : `tuplet${num}`}
      pressed={shown?.tuplet?.num === num}
      onClick={() => actions.dispatch({ type: 'tuplet', num })}
    >
      <TupletGlyph num={num} />
    </PaletteKey>
  )
}

function TupletsKey({ upright = false }: { upright?: boolean }) {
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

function GraceKey() {
  const { t } = useTranslation(['editor', 'common'])
  const { actions } = useScoreEditorContext()
  const kind = useEditorState((state) => state.graceKind)
  const on = useEditorState((state) =>
    chosenNotes(state).some((n) => (n.marks?.grace?.length ?? 0) > 0),
  )
  const onStaff = useEditorState((state) => state.layer !== 'chords')
  return (
    <CornerKey
      label={t('common:withNote', {
        label: t('toolbox.grace.label'),
        note: t(`toolbox.grace.${kind}`),
      })}
      tool="grace"
      pressed={on}
      disabled={!onStaff}
      reason={t('reason.staff')}
      onTap={() => actions.dispatch({ type: 'grace' })}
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
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const can = useEditorState((state) => state.mark === null && flippable(state))
  return (['up', 'down'] as const).map((side) => (
    <PaletteKey
      key={side}
      label={t(side === 'up' ? 'stemUp' : 'stemDown')}
      disabled={!can}
      reason={t('reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'stem', side })}
    >
      <StemGlyph up={side === 'up'} />
    </PaletteKey>
  ))
}

function CrossKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const piano = useEditorState((state) => isHandLayer(state.layer))
  return (['upper', 'lower'] as const).map((to) => (
    <PaletteKey
      key={to}
      label={t(to === 'upper' ? 'crossUp' : 'crossDown')}
      disabled={!piano}
      reason={t('reason.onPianoStaff')}
      onClick={() => actions.dispatch({ type: 'cross', to })}
    >
      <CrossIcon up={to === 'upper'} />
    </PaletteKey>
  ))
}

function BeamKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const chosen = useEditorState((state) => spellNotes(state).length > 0)
  const marked = useEditorState(
    useShallow((state) => BEAM_MARKS.map((beam) => beamedAs(state, beam))),
  )
  const reset = useEditorState(beamMarked)
  return [
    <PaletteKey
      key="auto"
      label={t('beams.auto')}
      disabled={!reset}
      reason={t('reason.noBeamMarks')}
      onClick={() => actions.dispatch({ type: 'beam', beam: null })}
    >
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
    </PaletteKey>,
    ...BEAM_MARKS.map((beam, at) => (
      <PaletteKey
        key={beam}
        label={t(`beams.${beam}`)}
        disabled={!chosen}
        reason={t('reason.chooseNote')}
        pressed={marked[at] ?? false}
        onClick={() => actions.dispatch({ type: 'beam', beam })}
      >
        <BeamIcon beam={beam} />
      </PaletteKey>
    )),
    <FlagKey key="featherAccel" flag="featherAccel" />,
    <FlagKey key="featherRit" flag="featherRit" />,
    <FlagKey key="beamCentred" flag="beamCentred" />,
    <FlagKey key="beamletLeft" flag="beamletLeft" />,
    <FlagKey key="beamletRight" flag="beamletRight" />,
  ]
}

function RegroupKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const chosen = useEditorState((state) => spellNotes(state).length > 0)
  const regroupable = useEditorState(beamMarked)
  return (
    <PaletteKey
      label={t('regroup')}
      disabled={!regroupable}
      reason={t(chosen ? 'reason.grouped' : 'reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'regroup' })}
    >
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
    </PaletteKey>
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

const FLAG_LABEL = {
  cue: 'cueSize',
  laissezVibrer: 'laissezVibrer',
  forced: 'forceDuration',
  uncautioned: 'suppressCourtesy',
  mute: 'suppressPlayback',
  noStem: 'hideStem',
  noHead: 'hideNotehead',
  noAccid: 'hideAccidental',
  tieDashed: 'dashedTie',
  fingerCautionary: 'cautionaryFingering',
  trillUpper: 'trillUpper',
  tupletNoNumber: 'tupletNoNumber',
  dynamicEditorial: 'dynamicEditorial',
  dynamicLinked: 'dynamicLinked',
  dynamicVoice: 'dynamicVoice',
  tupletNoBracket: 'tupletNoBracket',
  featherAccel: 'beams.featherAccel',
  beamCentred: 'beams.centred',
  beamletLeft: 'beams.beamletLeft',
  beamletRight: 'beams.beamletRight',
  featherRit: 'beams.featherRit',
} as const

const SPAN_FLAG_LABEL = {
  dashed: 'dashedSlur',
  niente: 'niente',
  words: 'hairpinWords',
  pocoAPoco: 'pocoAPoco',
  poco: 'hairpinPoco',
  molto: 'hairpinMolto',
} as const satisfies Record<SpanFlag, string>

const FLAG_ICON: Record<NoteFlag, ReactNode> = {
  dynamicLinked: (
    <path
      d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  ),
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
    <text x="12" y="15" textAnchor="middle" fontSize="7" fontStyle="italic" fill="currentColor">
      poco a p.
    </text>
  ),
  poco: (
    <text x="12" y="15" textAnchor="middle" fontSize="9" fontStyle="italic" fill="currentColor">
      poco
    </text>
  ),
  molto: (
    <text x="12" y="15" textAnchor="middle" fontSize="9" fontStyle="italic" fill="currentColor">
      molto
    </text>
  ),
}

export function FlagKey({ flag }: { flag: NoteFlag }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const chosen = useEditorState(flagApplies(flag))
  const any = useEditorState((state) => spellNotesAcross(state).length > 0)
  const on = useEditorState(flaggedAs(flag))
  return (
    <PaletteKey
      label={t(FLAG_LABEL[flag])}
      disabled={!chosen}
      reason={t(any ? 'reason.flagNeedsMark' : 'reason.chooseNote')}
      pressed={on}
      onClick={() => actions.dispatch({ type: 'flag', flag })}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
        {FLAG_ICON[flag]}
      </svg>
    </PaletteKey>
  )
}

export function SpanFlagKey({ flag }: { flag: SpanFlag }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const chosen = useEditorState(spanFlagApplies(flag))
  const on = useEditorState(spanFlaggedAs(flag))
  return (
    <PaletteKey
      label={t(SPAN_FLAG_LABEL[flag])}
      disabled={!chosen}
      reason={t('reason.chooseLine')}
      pressed={on}
      onClick={() => actions.dispatch({ type: 'spanFlag', flag })}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
        {SPAN_FLAG_ICON[flag]}
      </svg>
    </PaletteKey>
  )
}

function NoteheadKey({ head }: { head: Notehead | null }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const chosen = useEditorState((state) => spellNotes(state).length > 0)
  const on = useEditorState((state) => chosen && headOf(state) === head)
  return (
    <PaletteKey
      label={t(`noteheads.${head ?? 'normal'}`)}
      disabled={!chosen}
      reason={t('reason.chooseNote')}
      pressed={on}
      onClick={() => actions.dispatch({ type: 'notehead', head })}
    >
      <HeadGlyph head={head} />
    </PaletteKey>
  )
}

function RhythmSlashKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const chosen = useEditorState((state) => spellNotes(state).length > 0)
  const on = useEditorState((state) => {
    const notes = spellNotes(state)
    return notes.length > 0 && notes.every((n) => n.marks?.slash === 'rhythm')
  })
  return (
    <PaletteKey
      label={t('rhythmSlashes')}
      disabled={!chosen}
      reason={t('reason.chooseNote')}
      pressed={on}
      onClick={() => actions.dispatch({ type: 'rhythmSlash' })}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
        <path d="M4 18l4-6h2l-4 6zM13 18l4-6h2l-4 6z" />
        <path d="M9.3 12.6V3h1v9zM18.3 12.6V3h1v9zM9.3 3h10v2h-10z" />
      </svg>
    </PaletteKey>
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
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const [scaling, setScaling] = useState(false)
  const [mapping, setMapping] = useState(false)
  const count = useEditorState((state) => spellNotes(state).length)
  const turnable = useEditorState((state) => rotatable(spellNotes(state)))
  const halvable = useEditorState((state) => canScale(state, 0.5))
  const doublable = useEditorState((state) => canScale(state, 2))
  const explodable = useEditorState(canExplode)
  const implodable = useEditorState(canImplode)
  return (
    <>
      <PaletteKey
        label={t('retrograde')}
        disabled={count < 2}
        reason={t('reason.chooseNotes')}
        onClick={() => actions.dispatch({ type: 'retrograde' })}
      >
        <ArrowLeftRight aria-hidden className="size-6" />
      </PaletteKey>
      <PaletteKey
        label={t('invert')}
        disabled={count < 2}
        reason={t('reason.chooseNotes')}
        onClick={() => actions.dispatch({ type: 'invert' })}
      >
        <ArrowUpDown aria-hidden className="size-6" />
      </PaletteKey>
      <PaletteKey
        label={t('rotate')}
        disabled={!turnable}
        reason={t('reason.chooseNotes')}
        onClick={() => actions.dispatch({ type: 'rotate', by: 1 })}
      >
        <RotateCw aria-hidden className="size-6" />
      </PaletteKey>
      <PaletteKey
        label={t('transformScale.open')}
        disabled={count === 0}
        reason={t('reason.chooseNote')}
        onClick={() => setScaling(true)}
      >
        <Shuffle aria-hidden className="size-6" />
      </PaletteKey>
      {scaling ? <TransformScaleDialog onClose={() => setScaling(false)} /> : null}
      <PaletteKey
        label={t('mapPitches.open')}
        disabled={count === 0}
        reason={t('reason.chooseNote')}
        onClick={() => setMapping(true)}
      >
        <Replace aria-hidden className="size-6" />
      </PaletteKey>
      {mapping ? <MapPitchesDialog onClose={() => setMapping(false)} /> : null}
      <PaletteKey
        label={t('halve')}
        disabled={!halvable}
        reason={t(count > 0 ? 'reason.tooShortToHalve' : 'reason.chooseNote')}
        onClick={() => actions.dispatch({ type: 'scale', by: 0.5 })}
      >
        <span aria-hidden className="font-display text-lg leading-none">
          ♩÷2
        </span>
      </PaletteKey>
      <PaletteKey
        label={t('double')}
        disabled={!doublable}
        reason={t('reason.chooseNote')}
        onClick={() => actions.dispatch({ type: 'scale', by: 2 })}
      >
        <span aria-hidden className="font-display text-lg leading-none">
          ♩×2
        </span>
      </PaletteKey>
      <PaletteKey
        label={t('explode')}
        disabled={!explodable}
        reason={t('reason.chooseNotes')}
        onClick={() => actions.dispatch({ type: 'explode' })}
      >
        <Split aria-hidden className="size-6" />
      </PaletteKey>
      <PaletteKey
        label={t('implode')}
        disabled={!implodable}
        reason={t('reason.chooseNotes')}
        onClick={() => actions.dispatch({ type: 'implode' })}
      >
        <Merge aria-hidden className="size-6" />
      </PaletteKey>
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

export function PitchKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const shift = (semitones: number) => actions.dispatch({ type: 'shift', semitones })
  const step = (steps: number) => actions.dispatch({ type: 'step', steps })
  const pairs = [
    { by: 'step', up: t('stepUp'), down: t('stepDown'), move: step, size: 1 },
    { by: 'half', up: t('up'), down: t('down'), move: shift, size: 1 },
    { by: 'octave', up: t('octaveUp'), down: t('octaveDown'), move: shift, size: 12 },
  ] as const
  return (
    <KeyGrid>
      <KeyAccidentalKeys />
      {use(ToolbarHere) ? null : <RespellKey />}
      <CourtesyKey />
      <RemoveAccidentalsKey />
      <FlagKey flag="uncautioned" />
      {pairs.flatMap(({ by, up, down, move, size }) => [
        <PaletteKey key={up} label={up} onClick={() => move(size)}>
          <Move up by={by} />
        </PaletteKey>,
        <PaletteKey key={down} label={down} onClick={() => move(-size)}>
          <Move up={false} by={by} />
        </PaletteKey>,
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
