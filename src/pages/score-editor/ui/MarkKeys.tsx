import { FieldKey } from './FieldKey'
import { PaletteGlyph } from './palette-glyph'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  canMergePedalLines,
  chosenNotes,
  hasMark,
  hasPedal,
  hasPedalLevel,
  selectionSpan,
  type MarkChoice,
} from '@/features/score-editor'
import { ChevronDown } from 'lucide-react'
import {
  DYNAMICS,
  TREMOLO_STROKES,
  SWING_STRENGTHS,
  SWING_UNITS,
  swingMark,
  swingOf,
  type Caesura,
  type Pedal,
  type SwingUnit,
} from '@/shared/lib/music'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/primitives/popover'
import { PaletteFormContext } from './palette-form'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useNotesChosen } from '../model/use-notes-chosen'
import type { Tool } from '../model/shortcuts'
import { KeyGrid, PaletteKey, SERIF_SIGN } from './palette-keys'
import { LineKeys } from './LineKeys'

const MUSIC = 'font-music text-3xl leading-none'
const PRINTED = `${SERIF_SIGN} italic`
function OnHead({ mark }: { mark: string }) {
  return (
    <span aria-hidden className="flex flex-col items-center gap-0.5 leading-none">
      <span className="text-sm font-bold">{mark}</span>
      <svg viewBox="0 0 14 10" className="h-2.5 w-3.5">
        <ellipse cx="7" cy="5" rx="6" ry="3.8" transform="rotate(-20 7 5)" fill="currentColor" />
      </svg>
    </span>
  )
}

function Drawn({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-6"
    >
      {children}
    </svg>
  )
}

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
      id={Object.values(mark).join(':')}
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
      id="removeArticulations"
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

export function ArticulationKeys() {
  const { t } = useTranslation('editor')
  return (
    <>
      <MarkKey
        mark={{ kind: 'articulation', articulation: 'staccato' }}
        label={t('marks.staccato')}
      >
        <OnHead mark="•" />
      </MarkKey>
      <MarkKey
        mark={{ kind: 'articulation', articulation: 'staccatissimo' }}
        label={t('marks.staccatissimo')}
      >
        <OnHead mark="▾" />
      </MarkKey>
      <MarkKey mark={{ kind: 'articulation', articulation: 'accent' }} label={t('marks.accent')}>
        <OnHead mark=">" />
      </MarkKey>
      <MarkKey mark={{ kind: 'articulation', articulation: 'tenuto' }} label={t('marks.tenuto')}>
        <OnHead mark="—" />
      </MarkKey>
      <MarkKey mark={{ kind: 'articulation', articulation: 'portato' }} label={t('marks.portato')}>
        <OnHead mark="•̲" />
      </MarkKey>
      <MarkKey mark={{ kind: 'articulation', articulation: 'marcato' }} label={t('marks.marcato')}>
        <OnHead mark="^" />
      </MarkKey>
      <RemoveArticulationsKey />
    </>
  )
}

export function HoldKeys() {
  const { t } = useTranslation('editor')
  return (
    <>
      <MarkKey mark={{ kind: 'articulation', articulation: 'fermata' }} label={t('marks.fermata')}>
        <span aria-hidden className={MUSIC}>
          𝄐
        </span>
      </MarkKey>
      <MarkKey
        mark={{ kind: 'articulation', articulation: 'fermata-short' }}
        label={t('marks.fermata-short')}
      >
        <Drawn>
          <path d="M11 17.5h2v2h-2z" fill="currentColor" stroke="none" />
          <path d="M3.5 16L12 5l8.5 11" />
        </Drawn>
      </MarkKey>
      <MarkKey
        mark={{ kind: 'articulation', articulation: 'fermata-long' }}
        label={t('marks.fermata-long')}
      >
        <Drawn>
          <path d="M11 17.5h2v2h-2z" fill="currentColor" stroke="none" />
          <path d="M3.5 16V6.5h17V16" />
        </Drawn>
      </MarkKey>
      <MarkKey mark={{ kind: 'articulation', articulation: 'breath' }} label={t('marks.breath')}>
        <span aria-hidden className="font-display text-3xl font-bold leading-none">
          ’
        </span>
      </MarkKey>
      {CAESURA_KEYS.map(({ caesura, path, filled }) => (
        <MarkKey
          key={caesura}
          mark={{ kind: 'articulation', articulation: caesura }}
          label={t(`marks.${caesura}`)}
        >
          <Drawn>
            <path d={path} {...(filled && { fill: 'currentColor', stroke: 'none' })} />
          </Drawn>
        </MarkKey>
      ))}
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
          <path
            d="M9.1 14.6c-.6-1.4.8-3.1 2.9-3.8s4.2-.3 4.8 1.1-.8 3.1-2.9 3.8-4.2.3-4.8-1.1Z"
            fill="currentColor"
            stroke="none"
          />
          <path d="M2.5 21c3 0 5-2.5 6.3-6.5" />
        </Drawn>
      </MarkKey>
      <MarkKey mark={{ kind: 'articulation', articulation: 'plop' }} label={t('marks.plop')}>
        <Drawn>
          <path
            d="M9.1 14.6c-.6-1.4.8-3.1 2.9-3.8s4.2-.3 4.8 1.1-.8 3.1-2.9 3.8-4.2.3-4.8-1.1Z"
            fill="currentColor"
            stroke="none"
          />
          <path d="M2.5 3c3 0 5 3 6.3 8" />
        </Drawn>
      </MarkKey>
      <MarkKey mark={{ kind: 'articulation', articulation: 'doit' }} label={t('marks.doit')}>
        <Drawn>
          <path
            d="M9.1 14.6c-.6-1.4.8-3.1 2.9-3.8s4.2-.3 4.8 1.1-.8 3.1-2.9 3.8-4.2.3-4.8-1.1Z"
            fill="currentColor"
            stroke="none"
          />
          <path d="M17 11.3c2-.5 3.8-2.5 4.5-8" />
        </Drawn>
      </MarkKey>
      <MarkKey mark={{ kind: 'articulation', articulation: 'fall' }} label={t('marks.fall')}>
        <Drawn>
          <path
            d="M9.1 14.6c-.6-1.4.8-3.1 2.9-3.8s4.2-.3 4.8 1.1-.8 3.1-2.9 3.8-4.2.3-4.8-1.1Z"
            fill="currentColor"
            stroke="none"
          />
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
    <Popover>
      <PopoverTrigger
        render={
          <PaletteKey label={label} pressed={on} span="wide">
            <span aria-hidden className="flex items-center gap-0.5">
              <SwingGlyph unit={unit} />
              <ChevronDown className="size-3.5!" strokeWidth={2.5} />
            </span>
          </PaletteKey>
        }
      />
      <PopoverContent aria-label={label} side="top" className="w-72 max-w-[calc(100vw-2rem)] p-3">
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
      </PopoverContent>
    </Popover>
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

export function DynamicKeys() {
  const { t } = useTranslation('editor')
  return (
    <>
      <FieldKey field="dynamic" />
      {DYNAMICS.map((dynamic) => (
        <MarkKey key={dynamic} mark={{ kind: 'dynamic', dynamic }} label={t(`marks.${dynamic}`)}>
          <span aria-hidden className={PRINTED}>
            {dynamic}
          </span>
        </MarkKey>
      ))}
    </>
  )
}
