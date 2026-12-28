import { ArrowLeftRight, Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  canMergePedalLines,
  canSplitPedalLines,
  chosenNotes,
  markOn,
  selectionSpan,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import { cn } from '@piano/ui/lib'
import {
  COMBINED,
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
import { MUSIC_SIGN, SERIF_SIGN } from './faces/key-face'
import {
  ARPEGGIO_MARKS,
  BOWING_MARKS,
  BREATH_MARKS,
  CAESURA_MARKS,
  dynamicFace,
  FERMATA_MARKS,
  JAZZ_ARTICULATIONS,
  markId,
  PEDAL_MARKS,
  STRAIGHT_MARK,
  swingFace,
  TREMOLO_MARKS,
  TURN_MARKS,
  TWO_NOTE_TREMOLOS,
  type MarkFace,
} from './faces/mark-faces'
import {
  CommandKey,
  CommandKeys,
  FoldingPaletteGroup,
  KeyGrid,
  PaletteKey,
  Printed,
  PopoverKey,
  type Remembered,
} from './palette-keys'
import { useNotesChosen } from './use-notes-chosen'

export function MarkKey({ face, remembered = true }: Remembered & { face: MarkFace }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const { mark, label, picture } = face
  const on = useEditorState((state) => markOn(state, mark))
  const chosen = useNotesChosen()
  return (
    <PaletteKey
      label={label(t)}
      tool={remembered ? markId(mark) : undefined}
      pressed={on}
      reason={chosen ? undefined : t('reason.chooseNote')}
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
      <FoldingPaletteGroup fold="holds/fermatas" title={t('palette.groups.fermatas')}>
        <KeyGrid label={t('palette.groups.fermatas')}>
          <MarkKeys faces={FERMATA_MARKS} />
          <BarFermataKey />
        </KeyGrid>
      </FoldingPaletteGroup>
      <FoldingPaletteGroup fold="holds/breaths" title={t('palette.groups.breathMarks')}>
        <KeyGrid label={t('palette.groups.breathMarks')}>
          <MarkKeys faces={BREATH_MARKS} />
        </KeyGrid>
      </FoldingPaletteGroup>
      <FoldingPaletteGroup fold="holds/caesuras" title={t('palette.groups.caesuras')}>
        <KeyGrid label={t('palette.groups.caesuras')}>
          <MarkKeys faces={CAESURA_MARKS} />
        </KeyGrid>
      </FoldingPaletteGroup>
    </>
  )
}

export function TechniqueKeys() {
  return (
    <KeyGrid>
      <CommandKey command="score/pedal" />
      <MarkKeys faces={PEDAL_MARKS} />
      <MergePedalsKey />
      <SplitPedalsKey />
      <MarkKeys faces={BOWING_MARKS} />
    </KeyGrid>
  )
}

export function OrnamentKeys() {
  return (
    <KeyGrid>
      <CommandKey command="score/trill" />
      <MarkKeys faces={TREMOLO_MARKS} />
      <MarkKeys faces={ARPEGGIO_MARKS} />
      <CommandKey command="score/line-gliss" />
      <MarkKeys faces={TURN_MARKS} />
      <CommandKey command="score/line-trill-line" />
      <MarkKeys faces={JAZZ_ARTICULATIONS} />
      <MarkKeys faces={TWO_NOTE_TREMOLOS} />
    </KeyGrid>
  )
}

const PAIRS: Readonly<Record<SwingUnit, string>> = {
  eighths: '𝅘𝅥𝅮𝅘𝅥𝅮',
  sixteenths: '𝅘𝅥𝅯𝅘𝅥𝅯',
}

function SwingGlyph({ unit }: { unit: SwingUnit }) {
  return (
    <span aria-hidden className="font-music text-lg leading-none">
      {PAIRS[unit]}
    </span>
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
  const label = t(unit === 'eighths' ? 'words.swingEighths' : 'words.swingSixteenths')
  return (
    <PopoverKey label={label} pressed={on} span="wide" face={<SwingGlyph unit={unit} />}>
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
  const { actions } = useScoreEditorContext()
  const can = useEditorState((state) => {
    const span = state.selection ? selectionSpan(state.selection) : { from: 0, to: Infinity }
    return canMergePedalLines(state.draft, span.from, span.to)
  })
  return (
    <PaletteKey
      label={t('mergePedals')}
      reason={can ? undefined : t('reason.noPedalGap')}
      onClick={() => actions.dispatch({ type: 'mergePedals' })}
    >
      <span aria-hidden className={cn(MUSIC_SIGN, 'large-text:text-xs')}>
        𝆮⌒𝆮
      </span>
    </PaletteKey>
  )
}

function SplitPedalsKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const can = useEditorState((state) => {
    const span = state.selection
      ? selectionSpan(state.selection)
      : { from: state.caret, to: state.caret }
    return canSplitPedalLines(state.draft, span.from, span.to)
  })
  return (
    <PaletteKey
      label={t('splitPedals')}
      reason={can ? undefined : t('reason.noPedalHeld')}
      onClick={() => actions.dispatch({ type: 'splitPedals' })}
    >
      <span aria-hidden className={MUSIC_SIGN}>
        𝆮 𝆮
      </span>
    </PaletteKey>
  )
}

const QUALIFIER_ROWS = [
  ['subito', 'possibile'],
  ['poco', 'molto', 'piu', 'meno'],
] as const satisfies readonly (readonly DynamicQualifier[])[]

function useChosenDynamic(): Dynamic | null {
  return useEditorState((state) => {
    const dynamics = new Set(chosenNotes(state).map((n) => n.marks?.dynamic))
    const [only] = dynamics
    return dynamics.size === 1 && only !== undefined ? only : null
  })
}

function QualifierKeys({
  qualifiers,
  value,
  onChange,
}: {
  qualifiers: readonly DynamicQualifier[]
  value: DynamicQualifier | null
  onChange: (next: DynamicQualifier | null) => void
}) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const chosen = useChosenDynamic()
  return qualifiers.map((qualifier) => (
    <PaletteKey
      key={qualifier}
      label={t(`dynamicQualifier.${qualifier}`)}
      pressed={value === qualifier}
      onClick={() => {
        const next = value === qualifier ? null : qualifier
        onChange(next)
        if (chosen) actions.dispatch({ type: 'mark', mark: dynamicFace(chosen, next).mark })
      }}
      className="text-foreground"
    >
      <span aria-hidden className={`${SERIF_SIGN} text-sm italic`}>
        {QUALIFIER_TEXT[qualifier]}
      </span>
    </PaletteKey>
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

function LevelStepper({
  level,
  onChange,
  place,
}: {
  level: Level
  onChange: (level: Level) => void
  place: 'first' | 'second'
}) {
  const { t } = useTranslation('editor')
  const name = t(`marks.${level}`)
  return (
    <div className="flex flex-col gap-1">
      <PaletteKey
        label={t(`pair.${place}Louder`, { level: name })}
        reason={stepped(level, true) === level ? t('pair.loudest') : undefined}
        onClick={() => onChange(stepped(level, true))}
      >
        <Plus aria-hidden className="size-4" />
      </PaletteKey>
      <PaletteKey
        label={t(`pair.${place}Softer`, { level: name })}
        reason={stepped(level, false) === level ? t('pair.softest') : undefined}
        onClick={() => onChange(stepped(level, false))}
      >
        <Minus aria-hidden className="size-4" />
      </PaletteKey>
    </div>
  )
}

function PairBuilder({ qualifier }: { qualifier: DynamicQualifier | null }) {
  const { t } = useTranslation('editor')
  const [first, setFirst] = useState<Level>('f')
  const [second, setSecond] = useState<Level>('p')
  const pair = pairOf(first, second)
  return (
    <div className="flex items-center justify-center gap-2">
      <LevelStepper level={first} onChange={setFirst} place="first" />
      <div className="flex flex-col items-center gap-1">
        {pair ? <MarkKey face={dynamicFace(pair, qualifier)} /> : null}
        <PaletteKey
          label={t('pair.swap')}
          onClick={() => {
            setFirst(second)
            setSecond(first)
          }}
        >
          <ArrowLeftRight aria-hidden className="size-4" />
        </PaletteKey>
      </div>
      <LevelStepper level={second} onChange={setSecond} place="second" />
    </div>
  )
}

export function DynamicKeys() {
  const { t } = useTranslation('editor')
  const [qualifier, setQualifier] = useState<DynamicQualifier | null>(null)
  const immediate = t('palette.groups.immediateDynamics')
  const gradual = t('palette.groups.gradualDynamics')
  const force = t('palette.groups.forceDynamics')
  const combined = t('palette.groups.combinedDynamics')
  return (
    <>
      <FoldingPaletteGroup fold="dynamics/immediate" title={immediate}>
        <KeyGrid label={t('palette.groups.qualifiers')} fit>
          {QUALIFIER_ROWS.map((row) => (
            <QualifierKeys
              key={row.join()}
              qualifiers={row}
              value={qualifier}
              onChange={setQualifier}
            />
          ))}
        </KeyGrid>
        <KeyGrid label={immediate}>
          <MarkKeys faces={LEVELS.map((dynamic) => dynamicFace(dynamic, qualifier))} />
        </KeyGrid>
      </FoldingPaletteGroup>
      <FoldingPaletteGroup fold="dynamics/gradual" title={gradual}>
        <KeyGrid label={gradual}>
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
        </KeyGrid>
      </FoldingPaletteGroup>
      <FoldingPaletteGroup fold="dynamics/force" title={force}>
        <KeyGrid label={force}>
          <MarkKeys faces={FORCES.map((dynamic) => dynamicFace(dynamic, qualifier))} />
        </KeyGrid>
      </FoldingPaletteGroup>
      <FoldingPaletteGroup fold="dynamics/combined" title={combined}>
        <PairBuilder qualifier={qualifier} />
        <KeyGrid label={combined}>
          <MarkKeys faces={COMBINED.map((dynamic) => dynamicFace(dynamic, qualifier))} />
        </KeyGrid>
      </FoldingPaletteGroup>
    </>
  )
}

function BarFermataKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  return (
    <PaletteKey
      label={t('barline.barFermata')}
      onClick={() => actions.dispatch({ type: 'barMarks', choice: 'barFermata' })}
    >
      <span aria-hidden className="relative flex h-7 w-6 items-end justify-center">
        <span className="absolute inset-y-1 left-1/2 w-px -translate-x-1/2 bg-current" />
        <Printed text="𝄐" music />
      </span>
    </PaletteKey>
  )
}
