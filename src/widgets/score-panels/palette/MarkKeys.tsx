import { ArrowLeftRight, Minus, Plus } from 'lucide-react'
import { cn, useLocale } from '@piano/ui/lib'
import { MusicSign } from '@piano/ui/music'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import {
  canMergePedalLines,
  canSplitPedalLines,
  chosenNotes,
  markOn,
  takesMark,
  selectionSpan,
  useEditorState,
  useEditorActions,
} from '@/features/edit-score'
import {
  COMBINED,
  expressionsIn,
  FORCES,
  FORTE_SIDE,
  LEVELS,
  PIANO_SIDE,
  pairOf,
  type Level,
  QUALIFIER_TEXT,
  SWING_STRENGTHS,
  SWING_UNITS,
  swingOf,
  type Dynamic,
  type DynamicQualifier,
  type SwingUnit,
} from '@piano/music'
import { StrokeIcon } from './StrokeIcon'
import { usePalettePlace } from './palette-place'
import { SwingSign } from './faces/live-signs'
import {
  ARPEGGIO_MARKS,
  BAROQUE_MARKS,
  BOWING_MARKS,
  BREATH_MARKS,
  CAESURA_MARKS,
  dynamicFace,
  FERMATA_MARKS,
  JAZZ_ARTICULATIONS,
  markId,
  PEDAL_MARKS,
  STRAIGHT_MARK,
  SWING_WORDS,
  swingFace,
  TREMOLO_MARKS,
  TURN_MARKS,
  TWO_NOTE_TREMOLOS,
  UPRIGHT_MARKS,
  type MarkFace,
} from './faces/mark-faces'
import {
  CommandKey,
  CommandKeys,
  FoldingPaletteGroup,
  KeyGrid,
  KeyGroup,
  PaletteKey,
  TermKey,
  PopoverKey,
  type Remembered,
} from './palette-keys'
import { PaletteAt } from './PaletteAt'
import { ExpressionKeys } from './TextKeys'
import { VelocityField } from './VelocityField'

export function MarkKey({ face, remembered = true }: Remembered & { face: MarkFace }) {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const { mark, label, picture, span } = face
  const locale = useLocale()
  const on = useEditorState((state) => markOn(state, mark))
  const taken = useEditorState((state) => takesMark(state, mark))
  return (
    <PaletteKey
      label={label(t, locale)}
      span={span}
      tool={remembered ? markId(mark) : undefined}
      pressed={on}
      reason={taken ? undefined : t('reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'mark', mark })}
    >
      {picture}
    </PaletteKey>
  )
}

function MarkKeys({ faces }: { faces: readonly MarkFace[] }) {
  return faces.map((face) => <MarkKey key={markId(face.mark)} face={face} />)
}

export function HoldKeys() {
  const { t } = useTranslation('editor')
  return (
    <>
      <KeyGroup fold="holds/fermatas" title={t('palette.groups.fermatas')}>
        <MarkKeys faces={FERMATA_MARKS} />
        <BarFermataKey />
      </KeyGroup>
      <KeyGroup fold="holds/breaths" title={t('palette.groups.breathMarks')}>
        <MarkKeys faces={BREATH_MARKS} />
      </KeyGroup>
      <KeyGroup fold="holds/caesuras" title={t('palette.groups.caesuras')}>
        <MarkKeys faces={CAESURA_MARKS} />
      </KeyGroup>
    </>
  )
}

const PEDAL_WORDS: ReadonlySet<string> = new Set(['una-corda', 'tre-corde', 'sost-ped'])
const KEYBOARD_EXPRESSIONS = expressionsIn('keyboard').filter((each) => !PEDAL_WORDS.has(each))

export function TechniqueKeys() {
  const { t } = useTranslation('editor')
  return (
    <>
      <KeyGroup fold="techniques/pedals" title={t('palette.groups.pedals')}>
        <CommandKey command="score/pedal" />
        <MarkKeys faces={PEDAL_MARKS} />
        <MergePedalsKey />
        <SplitPedalsKey />
      </KeyGroup>
      <KeyGroup fold="techniques/keyboard" title={t('palette.groups.keyboard')}>
        <ExpressionKeys expressions={KEYBOARD_EXPRESSIONS} />
      </KeyGroup>
      <KeyGroup fold="techniques/common" title={t('palette.groups.common')}>
        <ExpressionKeys expressions={expressionsIn('common')} />
      </KeyGroup>
      <KeyGroup fold="techniques/choral" title={t('palette.groups.choral')}>
        <ExpressionKeys expressions={expressionsIn('choral')} />
      </KeyGroup>
      <KeyGroup fold="techniques/strings" title={t('palette.groups.strings')}>
        <MarkKeys faces={BOWING_MARKS} />
        <ExpressionKeys expressions={expressionsIn('strings')} />
      </KeyGroup>
    </>
  )
}

export function OrnamentKeys() {
  const { t } = useTranslation('editor')
  return (
    <>
      <KeyGroup fold="ornaments/classical" title={t('palette.groups.classicalOrnaments')}>
        <CommandKey command="score/trill" />
        <CommandKey command="score/line-trill-line" />
        <MarkKeys faces={TURN_MARKS} />
      </KeyGroup>
      <KeyGroup fold="ornaments/compound" title={t('palette.groups.compoundOrnaments')}>
        <MarkKeys faces={BAROQUE_MARKS} />
      </KeyGroup>
      <KeyGroup fold="ornaments/tremolos" title={t('palette.groups.tremolos')}>
        <MarkKeys faces={TREMOLO_MARKS} />
        <MarkKeys faces={TWO_NOTE_TREMOLOS} />
      </KeyGroup>
      <KeyGroup fold="ornaments/arpeggios" title={t('palette.groups.arpeggios')}>
        <MarkKeys faces={ARPEGGIO_MARKS} />
        <CommandKey command="score/line-gliss" />
        <CommandKey command="score/line-gliss-wavy" />
      </KeyGroup>
      <KeyGroup fold="ornaments/jazz" title={t('palette.groups.jazz')}>
        <MarkKeys faces={JAZZ_ARTICULATIONS} />
      </KeyGroup>
    </>
  )
}

export function UprightKeys() {
  const { t } = useTranslation('editor')
  return (
    <KeyGroup fold="lines/upright" title={t('palette.groups.upright')}>
      <MarkKeys faces={UPRIGHT_MARKS} />
    </KeyGroup>
  )
}

function SwingUnitKey({ unit }: { unit: SwingUnit }) {
  const { t } = useTranslation('editor')
  const on = useEditorState((state) => {
    const notes = chosenNotes(state)
    return (
      notes.length > 0 &&
      notes.every((n) => n.marks?.swing && swingOf(n.marks.swing)?.unit === unit)
    )
  })
  const label = t(SWING_WORDS[unit])
  return (
    <PopoverKey label={label} pressed={on} span="wide" face={<SwingSign unit={unit} />}>
      <KeyGrid label={label} fit>
        {SWING_STRENGTHS.map((strength) => (
          <MarkKey key={strength} face={swingFace(unit, strength)} />
        ))}
      </KeyGrid>
    </PopoverKey>
  )
}

export function SwingKeys() {
  return (
    <>
      {SWING_UNITS.map((unit) => (
        <SwingUnitKey key={unit} unit={unit} />
      ))}
      <MarkKey face={STRAIGHT_MARK} />
    </>
  )
}

function MergePedalsKey() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const can = useEditorState((state) => {
    const span = state.selection ? selectionSpan(state.selection) : { from: 0, to: Infinity }
    return canMergePedalLines(state.draft, span.from, span.to)
  })
  return (
    <PaletteKey
      label={t('mergePedals')}
      span="wide"
      reason={can ? undefined : t('reason.noPedalGap')}
      onClick={() => actions.dispatch({ type: 'mergePedals' })}
    >
      <PedalPair joined />
    </PaletteKey>
  )
}

function PedalPair({ joined = false }: { joined?: boolean }) {
  const named = usePalettePlace().written === 'named-tile'
  const pedal = <MusicSign sign="keyboardPedalPed" em={26} cell={28} />
  return (
    <span
      aria-hidden
      className={cn('flex items-center *:h-full *:w-auto', named ? 'h-3.5 gap-0.5' : 'h-7 gap-1')}
    >
      {pedal}
      {joined ? (
        <StrokeIcon width={1.5}>
          <path d="M3 15 C8 8 16 8 21 15" />
        </StrokeIcon>
      ) : null}
      {pedal}
    </span>
  )
}

function SplitPedalsKey() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const can = useEditorState((state) => {
    const span = state.selection
      ? selectionSpan(state.selection)
      : { from: state.caret, to: state.caret }
    return canSplitPedalLines(state.draft, span.from, span.to)
  })
  return (
    <PaletteKey
      label={t('splitPedals')}
      span="wide"
      reason={can ? undefined : t('reason.noPedalHeld')}
      onClick={() => actions.dispatch({ type: 'splitPedals' })}
    >
      <PedalPair />
    </PaletteKey>
  )
}

const QUALIFIERS = [
  'subito',
  'possibile',
  'poco',
  'molto',
  'piu',
  'meno',
] as const satisfies readonly DynamicQualifier[]

interface ChosenDynamic {
  readonly dynamic: Dynamic | null
  readonly qualifier: DynamicQualifier | null
}

function useChosenDynamic(): ChosenDynamic {
  return useEditorState(
    useShallow((state) => {
      const marks = chosenNotes(state).map((n) => n.marks)
      const only = <K extends 'dynamic' | 'dynamicQualifier'>(key: K) =>
        new Set(marks.map((each) => each?.[key])).size === 1 ? (marks[0]?.[key] ?? null) : null
      return { dynamic: only('dynamic'), qualifier: only('dynamicQualifier') }
    }),
  )
}

function QualifierKeys({
  dynamic,
  value,
  onChange,
}: {
  dynamic: Dynamic | null
  value: DynamicQualifier | null
  onChange: (next: DynamicQualifier | null) => void
}) {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  return QUALIFIERS.map((qualifier) => (
    <TermKey
      key={qualifier}
      label={QUALIFIER_TEXT[qualifier]}
      term={QUALIFIER_TEXT[qualifier]}
      meaning={t(`dynamicQualifier.${qualifier}`)}
      short
      pressed={value === qualifier}
      onClick={() => {
        const next = value === qualifier ? null : qualifier
        onChange(next)
        if (dynamic) actions.dispatch({ type: 'mark', mark: dynamicFace(dynamic, next).mark })
      }}
    />
  ))
}

const sideOf = (level: Level): readonly Level[] =>
  FORTE_SIDE.some((each) => each === level) ? FORTE_SIDE : PIANO_SIDE

function stepped(level: Level, louder: boolean): Level {
  const side = sideOf(level)
  const at = side.indexOf(level)
  const forte = side === FORTE_SIDE
  const next = side[at + (louder === forte ? 1 : -1)]
  return next ?? level
}

function StepKey({
  level,
  louder,
  place,
  onChange,
}: {
  level: Level
  louder: boolean
  place: 'first' | 'second'
  onChange: (level: Level) => void
}) {
  const { t } = useTranslation('editor')
  const next = stepped(level, louder)
  const Sign = louder ? Plus : Minus
  return (
    <PaletteKey
      label={t(`pair.${place}${louder ? 'Louder' : 'Softer'}`, { level: t(`marks.${level}`) })}
      reason={next === level ? t(louder ? 'pair.loudest' : 'pair.softest') : undefined}
      onClick={() => onChange(next)}
    >
      <Sign aria-hidden className="size-4" />
    </PaletteKey>
  )
}

function PairBuilder({ qualifier }: { qualifier: DynamicQualifier | null }) {
  const { t } = useTranslation('editor')
  const [first, setFirst] = useState<Level>('f')
  const [second, setSecond] = useState<Level>('p')
  const pair = pairOf(first, second)
  return (
    <PaletteAt columns={3}>
      <KeyGrid label={t('pair.label')}>
        <StepKey level={first} louder place="first" onChange={setFirst} />
        {pair ? <MarkKey face={dynamicFace(pair, qualifier)} /> : <span />}
        <StepKey level={second} louder place="second" onChange={setSecond} />
        <StepKey level={first} louder={false} place="first" onChange={setFirst} />
        <PaletteKey
          label={t('pair.swap')}
          onClick={() => {
            setFirst(second)
            setSecond(first)
          }}
        >
          <ArrowLeftRight aria-hidden className="size-4" />
        </PaletteKey>
        <StepKey level={second} louder={false} place="second" onChange={setSecond} />
      </KeyGrid>
    </PaletteAt>
  )
}

export function DynamicKeys() {
  const { t } = useTranslation('editor')
  const chosen = useChosenDynamic()
  const [ahead, setAhead] = useState<DynamicQualifier | null>(null)
  const qualifier = chosen.dynamic ? chosen.qualifier : ahead
  const immediate = t('palette.groups.immediateDynamics')
  const gradual = t('palette.groups.gradualDynamics')
  const force = t('palette.groups.forceDynamics')
  const combined = t('palette.groups.combinedDynamics')
  return (
    <>
      <FoldingPaletteGroup fold="dynamics/immediate" title={immediate}>
        <KeyGrid label={t('palette.groups.qualifiers')} fit>
          <QualifierKeys dynamic={chosen.dynamic} value={qualifier} onChange={setAhead} />
        </KeyGrid>
        <KeyGrid label={immediate}>
          <MarkKeys faces={LEVELS.map((dynamic) => dynamicFace(dynamic, qualifier))} />
        </KeyGrid>
      </FoldingPaletteGroup>
      <KeyGroup fold="dynamics/gradual" title={gradual}>
        <CommandKeys
          commands={[
            'score/line-cresc',
            'score/line-dim',
            'score/line-messa',
            'score/line-messaDown',
            'score/span-flag-words',
            'score/span-flag-poco',
            'score/span-flag-molto',
            'score/span-flag-pocoAPoco',
            'score/span-flag-niente',
          ]}
        />
      </KeyGroup>
      <KeyGroup fold="dynamics/force" title={force}>
        <MarkKeys faces={FORCES.map((dynamic) => dynamicFace(dynamic, qualifier))} />
      </KeyGroup>
      <FoldingPaletteGroup fold="dynamics/combined" title={combined}>
        <PairBuilder qualifier={qualifier} />
        <KeyGrid label={combined}>
          <MarkKeys faces={COMBINED.map((dynamic) => dynamicFace(dynamic, qualifier))} />
        </KeyGrid>
      </FoldingPaletteGroup>
      <FoldingPaletteGroup fold="dynamics/velocity" title={t('velocity.label')}>
        <VelocityField />
      </FoldingPaletteGroup>
    </>
  )
}

function BarFermataKey() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  return (
    <PaletteKey
      label={t('barline.barFermata')}
      onClick={() => actions.dispatch({ type: 'barMarks', choice: 'barFermata' })}
    >
      <span aria-hidden className="relative flex h-7 w-6 items-end justify-center">
        <span className="absolute inset-y-1 left-1/2 w-px -translate-x-1/2 bg-current" />
        <MusicSign sign="fermataAbove" em={34} />
      </span>
    </PaletteKey>
  )
}
