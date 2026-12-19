import { ArrowLeftRight, Minus, Plus } from 'lucide-react'
import { FieldKey } from './FieldKey'
import { PaletteGlyph } from './palette-glyph'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  canMergePedalLines,
  canSplitPedalLines,
  chosenNotes,
  hasMark,
  hasPedal,
  hasPedalLevel,
  selectionSpan,
  type MarkChoice,
} from '@/features/edit-score'
import {
  COMBINED,
  FORCES,
  FORTE_SIDE,
  LEVELS,
  PIANO_SIDE,
  isPaired,
  pairedLevels,
  pairOf,
  type Level,
  QUALIFIER_TEXT,
  TREMOLO_STROKES,
  SWING_STRENGTHS,
  SWING_UNITS,
  swingMark,
  swingOf,
  type Articulation,
  type Breath,
  type Caesura,
  type Dynamic,
  type DynamicQualifier,
  type Fermata,
  type Pedal,
  type SwingUnit,
} from '@/shared/lib/music'
import { PaletteFormContext } from './palette-form'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useNotesChosen } from '../model/use-notes-chosen'
import type { Tool } from '../model/shortcuts'
import { KeyGrid, PaletteKey, PanelGroup, PopoverKey, SERIF_SIGN } from './palette-keys'
import { SpanFlagKey } from './NoteKeys'
import { LineKeys } from './LineKeys'
import { Drawn } from './Drawn'
import { BarFermataKey } from './ScoreKeys'

const MUSIC = 'font-music text-3xl leading-none'
const PRINTED = `${SERIF_SIGN} italic`
function OnHead({ mark }: { mark: ReactNode }) {
  return (
    <span aria-hidden className="flex flex-col items-center gap-0.5 leading-none">
      <span className="text-sm font-bold">{mark}</span>
      <svg viewBox="0 0 14 10" className="h-2.5 w-3.5">
        <ellipse cx="7" cy="5" rx="6" ry="3.8" transform="rotate(-20 7 5)" fill="currentColor" />
      </svg>
    </span>
  )
}

const JAZZ_HEAD = (
  <path
    d="M9.1 14.6c-.6-1.4.8-3.1 2.9-3.8s4.2-.3 4.8 1.1-.8 3.1-2.9 3.8-4.2.3-4.8-1.1Z"
    fill="currentColor"
    stroke="none"
  />
)

const TREMOLO_HEAD = (
  <>
    <ellipse
      cx="9"
      cy="18.5"
      rx="3.6"
      ry="2.6"
      transform="rotate(-20 9 18.5)"
      fill="currentColor"
      stroke="none"
    />
    <path d="M12.3 18V3" strokeWidth="1.5" />
  </>
)

const MORDENT = 'M3 15 L7 9 L10 14 L14 8 L17 13 L21 7'
const LONG_MORDENT = 'M1 15 L4 10 L7 14 L10 9 L13 13 L16 8 L19 12 L23 7'

const useMarkOn = (mark: MarkChoice): boolean =>
  useEditorState((state) => {
    const notes = chosenNotes(state)
    if (mark.kind === 'pedal')
      return mark.level === undefined
        ? hasPedal(state.draft, notes, mark.pedal)
        : hasPedalLevel(state.draft, notes, mark.level)
    return notes.length > 0 && notes.every((n) => hasMark(n.marks, mark))
  })

function MarkKey({
  mark,
  label,
  tool,
  children,
}: {
  mark: MarkChoice
  label: string
  tool?: Tool
  children: ReactNode
}) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const on = useMarkOn(mark)
  const chosen = useNotesChosen()
  return (
    <PaletteKey
      label={label}
      tool={tool}
      recentName={Object.values(mark).join(':')}
      pressed={on}
      disabled={!chosen}
      reason={t('reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'mark', mark })}
    >
      {children}
    </PaletteKey>
  )
}

function RemoveArticulationsKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const carried = useEditorState((state) =>
    chosenNotes(state).some((n) => (n.marks?.articulations?.length ?? 0) > 0),
  )
  return (
    <PaletteKey
      label={t('marks.removeArticulations')}
      recentName="removeArticulations"
      pressed={false}
      disabled={!carried}
      reason={t('reason.noArticulations')}
      onClick={() => actions.dispatch({ type: 'clearArticulations' })}
    >
      <Drawn>
        <path d="M7 9h2v2H7z" fill="currentColor" stroke="none" />
        <path d="M13 7l4 3-4 3M4 20L20 4" />
      </Drawn>
    </PaletteKey>
  )
}

const CAESURA_KEYS: readonly { caesura: Caesura; path: string; filled?: true }[] = [
  { caesura: 'caesura', path: 'M7 19 L12 5 M12 19 L17 5' },
  { caesura: 'caesura-thick', path: 'M6 19l5-14h2l-5 14zM11 19l5-14h2l-5 14z', filled: true },
  { caesura: 'caesura-short', path: 'M8 17 L11 9 M13 17 L16 9' },
  { caesura: 'caesura-curved', path: 'M7 19 C10 14 10 10 12 5 M12 19 C15 14 15 10 17 5' },
  { caesura: 'caesura-stroke', path: 'M9.5 19 L14.5 5' },
]

const STRESS = (
  <svg viewBox="0 0 10 10" className="size-2.5">
    <path d="M1.5 8.5 7.6 1.2 9 2.4 3 9.2Z" fill="currentColor" />
  </svg>
)

const DORICO_ARTICULATIONS = [
  { articulation: 'accent', tool: 'accent', mark: '>' },
  { articulation: 'staccato', tool: 'staccato', mark: '•' },
  { articulation: 'marcato', tool: 'marcato', mark: '^' },
  { articulation: 'tenuto', tool: 'tenuto', mark: '—' },
  { articulation: 'stress', tool: 'stress', mark: STRESS },
  { articulation: 'staccatissimo', tool: 'staccatissimo', mark: '▾' },
  { articulation: 'unstress', tool: 'unstress', mark: '◡' },
  { articulation: 'portato', tool: 'portato', mark: '•̲' },
] as const satisfies readonly { articulation: Articulation; tool: Tool; mark: ReactNode }[]

const DELAYED_TURN = '\u2669\u{1D197}'

export function ArticulationKeys() {
  const { t } = useTranslation('editor')
  return (
    <>
      {DORICO_ARTICULATIONS.map(({ articulation, tool, mark }) => (
        <MarkKey
          key={articulation}
          mark={{ kind: 'articulation', articulation }}
          label={t(`marks.${articulation}`)}
          tool={tool}
        >
          <OnHead mark={mark} />
        </MarkKey>
      ))}
      <RemoveArticulationsKey />
    </>
  )
}

const DOT = <path d="M11 17.5h2v2h-2z" fill="currentColor" stroke="none" />

const FERMATA_KEYS: readonly { fermata: Fermata; path: string }[] = [
  { fermata: 'fermata', path: 'M3.5 16a8.5 8.5 0 0 1 17 0' },
  { fermata: 'fermata-very-short', path: 'M3.5 16L12 5l8.5 11M7.5 16L12 10.2l4.5 5.8' },
  { fermata: 'fermata-short', path: 'M3.5 16L12 5l8.5 11' },
  { fermata: 'fermata-long', path: 'M3.5 16V6.5h17V16' },
  { fermata: 'fermata-very-long', path: 'M3.5 16V5h17v11M7.5 16V9h9v7' },
  { fermata: 'curlew', path: 'M4 17c0-6.5 3.6-10 8-10s7 3 7 7.5' },
  { fermata: 'fermata-long-henze', path: 'M3.5 16c2-6.5 15-6.5 17 0M3.5 16v-3M20.5 16v-3' },
  { fermata: 'fermata-short-henze', path: 'M3.5 15c2.5-4.5 14.5-4.5 17 0' },
]

const BREATH_KEYS: readonly { breath: Breath; path: string; extra?: ReactNode }[] = [
  {
    breath: 'breath',
    path: 'M14.2 9.4c0 3.3-1.7 5.8-4.2 7.1',
    extra: <circle cx="12.4" cy="9.4" r="2" fill="currentColor" stroke="none" />,
  },
  { breath: 'breath-tick', path: 'M7 12.5l3.2 4L17.5 6' },
  { breath: 'breath-upbow', path: 'M8 6l4 12 4-12' },
  { breath: 'breath-salzedo', path: 'M6 15.5a6 6 0 0 1 12 0', extra: DOT },
]

function FermataKeys() {
  const { t } = useTranslation('editor')
  return FERMATA_KEYS.map(({ fermata, path }) => (
    <MarkKey
      key={fermata}
      mark={{ kind: 'articulation', articulation: fermata }}
      label={t(`marks.${fermata}`)}
    >
      <Drawn>
        {DOT}
        <path d={path} />
      </Drawn>
    </MarkKey>
  ))
}

function BreathKeys() {
  const { t } = useTranslation('editor')
  return BREATH_KEYS.map(({ breath, path, extra }) => (
    <MarkKey
      key={breath}
      mark={{ kind: 'articulation', articulation: breath }}
      label={t(`marks.${breath}`)}
    >
      <Drawn>
        {extra}
        <path d={path} />
      </Drawn>
    </MarkKey>
  ))
}

function CaesuraKeys() {
  const { t } = useTranslation('editor')
  return CAESURA_KEYS.map(({ caesura, path, filled }) => (
    <MarkKey
      key={caesura}
      mark={{ kind: 'articulation', articulation: caesura }}
      label={t(`marks.${caesura}`)}
    >
      <Drawn>
        <path d={path} {...(filled && { fill: 'currentColor', stroke: 'none' })} />
      </Drawn>
    </MarkKey>
  ))
}

export function HoldKeys() {
  const { t } = useTranslation('editor')
  return (
    <>
      <PanelGroup fold="holds/fermatas" title={t('palette.groups.fermatas')}>
        <KeyGrid label={t('palette.groups.fermatas')}>
          <FermataKeys />
          <BarFermataKey />
        </KeyGrid>
      </PanelGroup>
      <PanelGroup fold="holds/breaths" title={t('palette.groups.breathMarks')}>
        <KeyGrid label={t('palette.groups.breathMarks')}>
          <BreathKeys />
        </KeyGrid>
      </PanelGroup>
      <PanelGroup fold="holds/caesuras" title={t('palette.groups.caesuras')}>
        <KeyGrid label={t('palette.groups.caesuras')}>
          <CaesuraKeys />
          <FieldKey field="holds" />
        </KeyGrid>
      </PanelGroup>
    </>
  )
}

export function TechniqueKeys() {
  const { t } = useTranslation('editor')
  return (
    <>
      <MarkKey mark={{ kind: 'articulation', articulation: 'upbow' }} label={t('marks.upbow')}>
        <Drawn>
          <path d="M7 5l5 14 5-14" />
        </Drawn>
      </MarkKey>
      <MarkKey mark={{ kind: 'articulation', articulation: 'downbow' }} label={t('marks.downbow')}>
        <Drawn>
          <path d="M6 6h12v3.5H6z" fill="currentColor" stroke="none" />
          <path d="M6.75 9v10M17.25 9v10" />
        </Drawn>
      </MarkKey>
      <MarkKey mark={{ kind: 'articulation', articulation: 'stopped' }} label={t('marks.stopped')}>
        <Drawn>
          <path d="M12 6v12M6 12h12" />
        </Drawn>
      </MarkKey>
      <MarkKey mark={{ kind: 'articulation', articulation: 'open' }} label={t('marks.open')}>
        <Drawn>
          <circle cx="12" cy="12" r="4" />
        </Drawn>
      </MarkKey>
    </>
  )
}

export function JazzKeys() {
  const { t } = useTranslation('editor')
  return (
    <>
      <MarkKey mark={{ kind: 'articulation', articulation: 'scoop' }} label={t('marks.scoop')}>
        <Drawn>
          {JAZZ_HEAD}
          <path d="M2.5 21c3 0 5-2.5 6.3-6.5" />
        </Drawn>
      </MarkKey>
      <MarkKey mark={{ kind: 'articulation', articulation: 'plop' }} label={t('marks.plop')}>
        <Drawn>
          {JAZZ_HEAD}
          <path d="M2.5 3c3 0 5 3 6.3 8" />
        </Drawn>
      </MarkKey>
      <MarkKey mark={{ kind: 'articulation', articulation: 'doit' }} label={t('marks.doit')}>
        <Drawn>
          {JAZZ_HEAD}
          <path d="M17 11.3c2-.5 3.8-2.5 4.5-8" />
        </Drawn>
      </MarkKey>
      <MarkKey mark={{ kind: 'articulation', articulation: 'fall' }} label={t('marks.fall')}>
        <Drawn>
          {JAZZ_HEAD}
          <path d="M17 14.3c2 .5 3.8 2.5 4.5 7.5" />
        </Drawn>
      </MarkKey>
    </>
  )
}

const strokeGap = (strokes: number, gap: number) => (strokes > 4 ? gap * 0.8 : gap)

export function TwoNoteTremoloKeys() {
  const { t } = useTranslation('editor')
  return TREMOLO_STROKES.map((strokes) => (
    <MarkKey
      key={strokes}
      mark={{ kind: 'twoNoteTremolo', strokes }}
      label={t(`marks.twoNoteTremolo${strokes}`)}
    >
      <Drawn>
        <ellipse cx="5" cy="19" rx="3" ry="2.2" transform="rotate(-20 5 19)" />
        <ellipse cx="17" cy="17" rx="3" ry="2.2" transform="rotate(-20 17 17)" />
        <path d="M7.8 18.5V4 M19.8 16.5V3" strokeWidth="1.5" />
        {Array.from({ length: strokes }, (_, i) => (
          <path
            key={i}
            d={`M7.8 ${6.5 + i * strokeGap(strokes, 3)} L19.8 ${5 + i * strokeGap(strokes, 3)}`}
            strokeWidth="2"
          />
        ))}
      </Drawn>
    </MarkKey>
  ))
}

export function OrnamentKeys() {
  const { t } = useTranslation('editor')
  return (
    <>
      <MarkKey mark={{ kind: 'ornament', ornament: 'trill' }} label={t('marks.trill')} tool="trill">
        <span aria-hidden className={PRINTED}>
          tr
        </span>
      </MarkKey>
      {TREMOLO_STROKES.map((strokes) => (
        <MarkKey
          key={strokes}
          mark={{ kind: 'ornament', ornament: `tremolo-${strokes}` }}
          label={t(`marks.tremolo${strokes}`)}
        >
          <Drawn>
            {TREMOLO_HEAD}
            {Array.from({ length: strokes }, (_, i) => (
              <path
                key={i}
                d={`M8 ${7 + i * strokeGap(strokes, 2.8)} L16.5 ${4.5 + i * strokeGap(strokes, 2.8)}`}
                strokeWidth="2"
              />
            ))}
          </Drawn>
        </MarkKey>
      ))}
      <MarkKey mark={{ kind: 'ornament', ornament: 'buzz-roll' }} label={t('marks.buzzRoll')}>
        <Drawn>
          {TREMOLO_HEAD}
          <path d="M9.2 7.5h6.2l-6.2 5.6h6.2" strokeWidth="1.6" />
        </Drawn>
      </MarkKey>
      <MarkKey mark={{ kind: 'arpeggio', arpeggio: true }} label={t('marks.arpeggio')}>
        <Drawn>
          <path d="M12 2 C9 4 15 6 12 8 C9 10 15 12 12 14 C9 16 15 18 12 20 C9 21 12 22 12 22" />
        </Drawn>
      </MarkKey>
      <MarkKey mark={{ kind: 'arpeggio', arpeggio: 'up' }} label={t('marks.arpeggioUp')}>
        <PaletteGlyph smufl="arpeggiatoUp" />
      </MarkKey>
      <MarkKey mark={{ kind: 'arpeggio', arpeggio: 'down' }} label={t('marks.arpeggioDown')}>
        <PaletteGlyph smufl="arpeggiatoDown" />
      </MarkKey>
      <MarkKey mark={{ kind: 'arpeggio', arpeggio: 'nonarp' }} label={t('marks.nonArpeggio')}>
        <Drawn>
          <path d="M15 4 L10 4 L10 20 L15 20" />
        </Drawn>
      </MarkKey>
      <LineKeys lines={['gliss']} />
      <MarkKey mark={{ kind: 'ornament', ornament: 'mordent' }} label={t('marks.mordent')}>
        <Drawn>
          <path d={MORDENT} />
        </Drawn>
      </MarkKey>
      <MarkKey mark={{ kind: 'ornament', ornament: 'long-mordent' }} label={t('marks.longMordent')}>
        <Drawn>
          <path d={LONG_MORDENT} />
        </Drawn>
      </MarkKey>
      <MarkKey
        mark={{ kind: 'ornament', ornament: 'lower-mordent' }}
        label={t('marks.lowerMordent')}
      >
        <Drawn>
          <path d={MORDENT} />
          <path d="M12 4 L12 19" />
        </Drawn>
      </MarkKey>
      <MarkKey mark={{ kind: 'ornament', ornament: 'turn' }} label={t('marks.turn')}>
        <span aria-hidden className={MUSIC}>
          𝆗
        </span>
      </MarkKey>
      <MarkKey
        mark={{ kind: 'ornament', ornament: 'inverted-turn' }}
        label={t('marks.invertedTurn')}
      >
        <span aria-hidden className={`${MUSIC} relative`}>
          𝆗
          <span className="absolute inset-y-1 left-1/2 w-px -translate-x-1/2 bg-current" />
        </span>
      </MarkKey>
      <MarkKey mark={{ kind: 'ornament', ornament: 'delayed-turn' }} label={t('marks.delayedTurn')}>
        <span aria-hidden className={MUSIC}>
          {DELAYED_TURN}
        </span>
      </MarkKey>
      <MarkKey
        mark={{ kind: 'ornament', ornament: 'delayed-inverted-turn' }}
        label={t('marks.delayedInvertedTurn')}
      >
        <span aria-hidden className={`${MUSIC} relative`}>
          {DELAYED_TURN}
          <span className="absolute inset-y-1 right-1/4 w-px bg-current" />
        </span>
      </MarkKey>
      <MarkKey mark={{ kind: 'ornament', ornament: 'slashed-turn' }} label={t('marks.slashedTurn')}>
        <PaletteGlyph smufl="ornamentTurnSlash" em={40} />
      </MarkKey>
      <MarkKey mark={{ kind: 'ornament', ornament: 'haydn' }} label={t('marks.haydn')}>
        <PaletteGlyph smufl="ornamentHaydn" em={40} />
      </MarkKey>
      <MarkKey mark={{ kind: 'ornament', ornament: 'schleifer' }} label={t('marks.schleifer')}>
        <PaletteGlyph smufl="ornamentSchleifer" em={40} />
      </MarkKey>
    </>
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
      <PaletteFormContext value="grid">
        <KeyGrid label={label} fit>
          {SWING_STRENGTHS.map((strength) => (
            <MarkKey
              key={strength}
              mark={{ kind: 'swing', swing: swingMark(unit, strength) }}
              label={t(`swing.${strength}`)}
            >
              <span aria-hidden className="text-xs font-semibold">
                {t(`swing.short.${strength}`)}
              </span>
            </MarkKey>
          ))}
        </KeyGrid>
      </PaletteFormContext>
    </PopoverKey>
  )
}

export function SwingKeys() {
  const { t } = useTranslation('editor')
  return (
    <>
      {SWING_UNITS.map((unit) => (
        <SwingUnitKey key={unit} unit={unit} />
      ))}
      <MarkKey mark={{ kind: 'swing', swing: 'straight' }} label={t('words.straight')}>
        <span aria-hidden className="font-music text-lg leading-none">
          𝅘𝅥𝅮=𝅘𝅥𝅮
        </span>
      </MarkKey>
    </>
  )
}

const PEDALS = [
  { pedal: 'down', glyph: '𝆮', label: 'marks.pedalDown' },
  { pedal: 'change', glyph: '𝆯𝆮', label: 'marks.pedalChange' },
  { pedal: 'up', glyph: '𝆯', label: 'marks.pedalUp' },
] as const satisfies readonly { pedal: Pedal; glyph: string; label: string }[]

export function PedalKeys() {
  const { t } = useTranslation('editor')
  return PEDALS.map(({ pedal, glyph, label }) => (
    <MarkKey
      key={pedal}
      mark={{ kind: 'pedal', pedal }}
      label={t(label)}
      tool={pedal === 'down' ? 'pedal' : undefined}
    >
      <span aria-hidden className={MUSIC}>
        {glyph}
      </span>
    </MarkKey>
  ))
}

const PEDAL_DEPTHS = [
  { level: 0.25, sign: '¼' },
  { level: 0.5, sign: '½' },
  { level: 0.75, sign: '¾' },
  { level: 'full', sign: '1' },
] as const

export function PedalLevelKeys() {
  const { t } = useTranslation('editor')
  return PEDAL_DEPTHS.map(({ level, sign }) => (
    <MarkKey
      key={level}
      mark={{ kind: 'pedal', pedal: 'down', level }}
      label={t('marks.pedalLevel', { level: sign })}
    >
      <span aria-hidden className={SERIF_SIGN}>
        {sign}
      </span>
    </MarkKey>
  ))
}

export function MergePedalsKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const can = useEditorState((state) => {
    const span = state.selection ? selectionSpan(state.selection) : { from: 0, to: Infinity }
    return canMergePedalLines(state.draft, span.from, span.to)
  })
  return (
    <PaletteKey
      label={t('mergePedals')}
      disabled={!can}
      reason={t('reason.noPedalGap')}
      onClick={() => actions.dispatch({ type: 'mergePedals' })}
    >
      <span aria-hidden className={MUSIC}>
        𝆮⌒𝆮
      </span>
    </PaletteKey>
  )
}

export function SplitPedalsKey() {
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
      disabled={!can}
      reason={t('reason.noPedalHeld')}
      onClick={() => actions.dispatch({ type: 'splitPedals' })}
    >
      <span aria-hidden className={MUSIC}>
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

const dynamicMark = (dynamic: Dynamic, qualifier: DynamicQualifier | null): MarkChoice =>
  qualifier ? { kind: 'dynamic', dynamic, qualifier } : { kind: 'dynamic', dynamic }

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
        if (chosen) actions.dispatch({ type: 'mark', mark: dynamicMark(chosen, next) })
      }}
      className="text-foreground"
    >
      <span aria-hidden className={`${SERIF_SIGN} text-sm italic`}>
        {QUALIFIER_TEXT[qualifier]}
      </span>
    </PaletteKey>
  ))
}

function useDynamicName() {
  const { t } = useTranslation('editor')
  return (dynamic: Dynamic): string => {
    if (dynamic === 'fp' || dynamic === 'pf' || !isPaired(dynamic)) return t(`marks.${dynamic}`)
    const parts = pairedLevels(dynamic)
    return parts
      ? t('marks.paired', { first: t(`marks.${parts[0]}`), second: t(`marks.${parts[1]}`) })
      : dynamic
  }
}

function DynamicSignKeys({
  dynamics,
  qualifier,
}: {
  dynamics: readonly Dynamic[]
  qualifier: DynamicQualifier | null
}) {
  const name = useDynamicName()
  return dynamics.map((dynamic) => (
    <MarkKey key={dynamic} mark={dynamicMark(dynamic, qualifier)} label={name(dynamic)}>
      <span aria-hidden className={PRINTED}>
        {dynamic}
      </span>
    </MarkKey>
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
        disabled={stepped(level, true) === level}
        reason={t('pair.loudest')}
        onClick={() => onChange(stepped(level, true))}
      >
        <Plus aria-hidden className="size-4" />
      </PaletteKey>
      <PaletteKey
        label={t(`pair.${place}Softer`, { level: name })}
        disabled={stepped(level, false) === level}
        reason={t('pair.softest')}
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
  const name = useDynamicName()
  const pair = pairOf(first, second)
  return (
    <div className="flex items-center justify-center gap-2">
      <LevelStepper level={first} onChange={setFirst} place="first" />
      <div className="flex flex-col items-center gap-1">
        {pair ? (
          <MarkKey mark={dynamicMark(pair, qualifier)} label={name(pair)}>
            <span aria-hidden className={PRINTED}>
              {pair}
            </span>
          </MarkKey>
        ) : null}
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
      <PanelGroup fold="dynamics/immediate" title={immediate}>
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
          <DynamicSignKeys dynamics={LEVELS} qualifier={qualifier} />
          <FieldKey field="dynamic" />
        </KeyGrid>
      </PanelGroup>
      <PanelGroup fold="dynamics/gradual" title={gradual}>
        <KeyGrid label={gradual}>
          <LineKeys lines={['cresc', 'dim', 'messa', 'messaDown']} />
          <SpanFlagKey flag="words" />
          <SpanFlagKey flag="poco" />
          <SpanFlagKey flag="molto" />
          <SpanFlagKey flag="pocoAPoco" />
          <SpanFlagKey flag="niente" />
        </KeyGrid>
      </PanelGroup>
      <PanelGroup fold="dynamics/force" title={force}>
        <KeyGrid label={force}>
          <DynamicSignKeys dynamics={FORCES} qualifier={qualifier} />
        </KeyGrid>
      </PanelGroup>
      <PanelGroup fold="dynamics/combined" title={combined}>
        <PairBuilder qualifier={qualifier} />
        <KeyGrid label={combined}>
          <DynamicSignKeys dynamics={COMBINED} qualifier={qualifier} />
        </KeyGrid>
      </PanelGroup>
    </>
  )
}
