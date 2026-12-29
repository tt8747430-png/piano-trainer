import { ArrowDown, ArrowUp, EyeOff, FlipHorizontal2, LocateFixed, X } from 'lucide-react'
import type { TFunction } from 'i18next'
import type { ReactNode } from 'react'
import { BreathMarkIcon } from '@piano/ui'
import { MusicSign } from '@piano/ui/music'
import type { CommandId, MarkChoice } from '@/features/edit-score'
import {
  isPaired,
  pairedLevels,
  QUALIFIER_TEXT,
  swingMark,
  TREMOLO_STROKES,
  type Arpeggio,
  type Articulation,
  type Dynamic,
  type DynamicQualifier,
  type Ornament,
  type SwingStrength,
  type SwingUnit,
  type TremoloStrokes,
} from '@piano/music'
import { StrokeIcon } from '../StrokeIcon'
import {
  iconed,
  MUSIC_SIGN,
  PRINTED_SIGN,
  SERIF_SIGN,
  signed,
  staffed,
  stroked,
  type KeyFace,
} from './key-face'
import { StrengthSign, SwingSign } from './live-signs'

type EditorWords = TFunction<'editor'>

export interface MarkFace {
  readonly mark: MarkChoice
  readonly label: (t: EditorWords) => string
  readonly picture: ReactNode
}

export const markId = (mark: MarkChoice): string => Object.values(mark).join(':')

const onHead = (mark: ReactNode): KeyFace =>
  signed(
    <>
      <span className="text-sm font-semibold">{mark}</span>
      <svg viewBox="0 0 14 10" className="h-2.5 w-3.5">
        <ellipse cx="7" cy="5" rx="6" ry="3.8" transform="rotate(-20 7 5)" fill="currentColor" />
      </svg>
    </>,
    'flex flex-col items-center gap-0.5 leading-none',
  )

export const ARTICULATION_FACES = {
  'score/articulation-accent': onHead('>'),
  'score/articulation-staccato': onHead('•'),
  'score/articulation-marcato': onHead('^'),
  'score/articulation-tenuto': onHead('—'),
  'score/articulation-stress': onHead(
    <svg viewBox="0 0 10 10" className="size-2.5">
      <path d="M1.5 8.5 7.6 1.2 9 2.4 3 9.2Z" fill="currentColor" />
    </svg>,
  ),
  'score/articulation-staccatissimo': onHead('▾'),
  'score/articulation-unstress': onHead('◡'),
  'score/articulation-portato': onHead('•̲'),
  'score/clear-articulations': onHead(<X className="size-3" strokeWidth={3} />),
  'score/line-slur': staffed(
    <>
      <path d="M4 12 C8 4 16 4 20 12" />
      {[5, 19].map((cx) => (
        <ellipse
          key={cx}
          cx={cx}
          cy="17"
          rx="3.4"
          ry="2.4"
          transform={`rotate(-20 ${cx} 17)`}
          fill="currentColor"
          stroke="none"
        />
      ))}
    </>,
  ),
  'score/flip': iconed(FlipHorizontal2),
  'score/hide': iconed(EyeOff),
  'score/nudge-up': iconed(ArrowUp),
  'score/nudge-down': iconed(ArrowDown),
  'score/reset-position': iconed(LocateFixed),
  'score/field-fingering': signed('1', SERIF_SIGN),
} as const satisfies Partial<Readonly<Record<CommandId, KeyFace>>>

export const TECHNIQUE_FACES = {
  'score/pedal': signed('𝆮', MUSIC_SIGN),
  'score/field-techniques': signed('ped…', PRINTED_SIGN),
} as const satisfies Partial<Readonly<Record<CommandId, KeyFace>>>

const articulated = (articulation: Articulation, { picture }: KeyFace): MarkFace => ({
  mark: { kind: 'articulation', articulation },
  label: (t) => t(`marks.${articulation}`),
  picture,
})

const drawn = (children: ReactNode): KeyFace => ({ picture: <StrokeIcon>{children}</StrokeIcon> })

const FERMATA_DOT = <path d="M11 17.5h2v2h-2z" fill="currentColor" stroke="none" />

const dotted = (d: string): KeyFace =>
  drawn(
    <>
      {FERMATA_DOT}
      <path d={d} />
    </>,
  )

export const FERMATA_MARKS: readonly MarkFace[] = [
  articulated('fermata', dotted('M3.5 16a8.5 8.5 0 0 1 17 0')),
  articulated('fermata-very-short', dotted('M3.5 16L12 5l8.5 11M7.5 16L12 10.2l4.5 5.8')),
  articulated('fermata-short', dotted('M3.5 16L12 5l8.5 11')),
  articulated('fermata-long', dotted('M3.5 16V6.5h17V16')),
  articulated('fermata-very-long', dotted('M3.5 16V5h17v11M7.5 16V9h9v7')),
  articulated('curlew', dotted('M4 17c0-6.5 3.6-10 8-10s7 3 7 7.5')),
  articulated('fermata-long-henze', dotted('M3.5 16c2-6.5 15-6.5 17 0M3.5 16v-3M20.5 16v-3')),
  articulated('fermata-short-henze', dotted('M3.5 15c2.5-4.5 14.5-4.5 17 0')),
]

export const BREATH_MARKS: readonly MarkFace[] = [
  articulated('breath', { picture: <BreathMarkIcon aria-hidden className="size-6" /> }),
  articulated('breath-tick', stroked('M7 12.5l3.2 4L17.5 6')),
  articulated('breath-upbow', stroked('M8 6l4 12 4-12')),
  articulated('breath-salzedo', dotted('M6 15.5a6 6 0 0 1 12 0')),
]

export const CAESURA_MARKS: readonly MarkFace[] = [
  articulated('caesura', stroked('M7 19 L12 5 M12 19 L17 5')),
  articulated(
    'caesura-thick',
    drawn(<path d="M6 19l5-14h2l-5 14zM11 19l5-14h2l-5 14z" fill="currentColor" stroke="none" />),
  ),
  articulated('caesura-short', stroked('M8 17 L11 9 M13 17 L16 9')),
  articulated('caesura-curved', stroked('M7 19 C10 14 10 10 12 5 M12 19 C15 14 15 10 17 5')),
  articulated('caesura-stroke', stroked('M9.5 19 L14.5 5')),
]

export const BOWING_MARKS: readonly MarkFace[] = [
  articulated('upbow', stroked('M7 5l5 14 5-14')),
  articulated(
    'downbow',
    drawn(
      <>
        <path d="M6 6h12v3.5H6z" fill="currentColor" stroke="none" />
        <path d="M6.75 9v10M17.25 9v10" />
      </>,
    ),
  ),
  articulated('stopped', stroked('M12 6v12M6 12h12')),
  articulated('open', drawn(<circle cx="12" cy="12" r="4" />)),
]

const jazz = (d: string): KeyFace =>
  drawn(
    <>
      <path
        d="M9.1 14.6c-.6-1.4.8-3.1 2.9-3.8s4.2-.3 4.8 1.1-.8 3.1-2.9 3.8-4.2.3-4.8-1.1Z"
        fill="currentColor"
        stroke="none"
      />
      <path d={d} />
    </>,
  )

export const JAZZ_ARTICULATIONS: readonly MarkFace[] = [
  articulated('scoop', jazz('M2.5 21c3 0 5-2.5 6.3-6.5')),
  articulated('plop', jazz('M2.5 3c3 0 5 3 6.3 8')),
  articulated('doit', jazz('M17 11.3c2-.5 3.8-2.5 4.5-8')),
  articulated('fall', jazz('M17 14.3c2 .5 3.8 2.5 4.5 7.5')),
]

const strokesDrawn = (
  strokes: TremoloStrokes,
  gap: number,
  { x, y }: { x: readonly [number, number]; y: readonly [number, number] },
): ReactNode =>
  Array.from({ length: strokes }, (_, i) => {
    const down = i * (strokes > 4 ? gap * 0.8 : gap)
    return <path key={i} d={`M${x[0]} ${y[0] + down} L${x[1]} ${y[1] + down}`} strokeWidth="2" />
  })

export const TWO_NOTE_TREMOLOS: readonly MarkFace[] = TREMOLO_STROKES.map((strokes) => ({
  mark: { kind: 'twoNoteTremolo', strokes },
  label: (t) => t(`marks.twoNoteTremolo${strokes}`),
  picture: (
    <StrokeIcon>
      <ellipse cx="5" cy="19" rx="3" ry="2.2" transform="rotate(-20 5 19)" />
      <ellipse cx="17" cy="17" rx="3" ry="2.2" transform="rotate(-20 17 17)" />
      <path d="M7.8 18.5V4 M19.8 16.5V3" strokeWidth="1.5" />
      {strokesDrawn(strokes, 3, { x: [7.8, 19.8], y: [6.5, 5] })}
    </StrokeIcon>
  ),
}))

const tremolo = (across: ReactNode): KeyFace =>
  drawn(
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
      {across}
    </>,
  )

const ornamented = (
  ornament: Ornament,
  label: MarkFace['label'],
  { picture }: KeyFace,
): MarkFace => ({ mark: { kind: 'ornament', ornament }, label, picture })

const rolled = (arpeggio: Arpeggio, label: MarkFace['label'], picture: ReactNode): MarkFace => ({
  mark: { kind: 'arpeggio', arpeggio },
  label,
  picture,
})

export const TREMOLO_MARKS: readonly MarkFace[] = [
  ...TREMOLO_STROKES.map((strokes) =>
    ornamented(
      `tremolo-${strokes}`,
      (t) => t(`marks.tremolo${strokes}`),
      tremolo(strokesDrawn(strokes, 2.8, { x: [8, 16.5], y: [7, 4.5] })),
    ),
  ),
  ornamented(
    'buzz-roll',
    (t) => t('marks.buzzRoll'),
    tremolo(<path d="M9.2 7.5h6.2l-6.2 5.6h6.2" strokeWidth="1.6" />),
  ),
]

export const ARPEGGIO_MARKS: readonly MarkFace[] = [
  rolled(
    true,
    (t) => t('marks.arpeggio'),
    <StrokeIcon>
      <path d="M12 2 C9 4 15 6 12 8 C9 10 15 12 12 14 C9 16 15 18 12 20 C9 21 12 22 12 22" />
    </StrokeIcon>,
  ),
  rolled('up', (t) => t('marks.arpeggioUp'), <MusicSign sign="arpeggiatoUp" />),
  rolled('down', (t) => t('marks.arpeggioDown'), <MusicSign sign="arpeggiatoDown" />),
  rolled(
    'nonarp',
    (t) => t('marks.nonArpeggio'),
    <StrokeIcon>
      <path d="M15 4 L10 4 L10 20 L15 20" />
    </StrokeIcon>,
  ),
]

const MORDENT = 'M3 15 L7 9 L10 14 L14 8 L17 13 L21 7'
const TURN = '𝆗'
const DELAYED_TURN = '\u2669\u{1D197}'

const inverted = (turn: string, bar: string): KeyFace =>
  signed(
    <>
      {turn}
      <span className={bar} />
    </>,
    `${MUSIC_SIGN} relative`,
  )

export const TURN_MARKS: readonly MarkFace[] = [
  ornamented('mordent', (t) => t('marks.mordent'), stroked(MORDENT)),
  ornamented(
    'long-mordent',
    (t) => t('marks.longMordent'),
    stroked('M1 15 L4 10 L7 14 L10 9 L13 13 L16 8 L19 12 L23 7'),
  ),
  ornamented('lower-mordent', (t) => t('marks.lowerMordent'), stroked(`${MORDENT} M12 4 L12 19`)),
  ornamented('turn', (t) => t('marks.turn'), signed(TURN, MUSIC_SIGN)),
  ornamented(
    'inverted-turn',
    (t) => t('marks.invertedTurn'),
    inverted(TURN, 'absolute inset-y-1 left-1/2 w-px -translate-x-1/2 bg-current'),
  ),
  ornamented('delayed-turn', (t) => t('marks.delayedTurn'), signed(DELAYED_TURN, MUSIC_SIGN)),
  ornamented(
    'delayed-inverted-turn',
    (t) => t('marks.delayedInvertedTurn'),
    inverted(DELAYED_TURN, 'absolute inset-y-1 right-1/4 w-px bg-current'),
  ),
  ornamented('slashed-turn', (t) => t('marks.slashedTurn'), {
    picture: <MusicSign sign="ornamentTurnSlash" em={40} />,
  }),
  ornamented('haydn', (t) => t('marks.haydn'), {
    picture: <MusicSign sign="ornamentHaydn" em={40} />,
  }),
  ornamented('schleifer', (t) => t('marks.schleifer'), {
    picture: <MusicSign sign="ornamentSchleifer" em={40} />,
  }),
]

const depth = (level: 0.25 | 0.5 | 0.75 | 'full', sign: string): MarkFace => ({
  mark: { kind: 'pedal', pedal: 'down', level },
  label: (t) => t('marks.pedalLevel', { level: sign }),
  ...signed(sign, SERIF_SIGN),
})

export const PEDAL_MARKS: readonly MarkFace[] = [
  {
    mark: { kind: 'pedal', pedal: 'change' },
    label: (t) => t('marks.pedalChange'),
    ...signed('𝆯𝆮', MUSIC_SIGN),
  },
  {
    mark: { kind: 'pedal', pedal: 'up' },
    label: (t) => t('marks.pedalUp'),
    ...signed('𝆯', MUSIC_SIGN),
  },
  depth(0.25, '¼'),
  depth(0.5, '½'),
  depth(0.75, '¾'),
  depth('full', '1'),
]

export const STRAIGHT_MARK: MarkFace = {
  mark: { kind: 'swing', swing: 'straight' },
  label: (t) => t('words.straight'),
  ...signed('𝅘𝅥𝅮=𝅘𝅥𝅮', 'font-music text-lg leading-none'),
}

export const SWING_WORDS = {
  eighths: 'words.swingEighths',
  sixteenths: 'words.swingSixteenths',
} as const satisfies Record<SwingUnit, string>

export const swingFace = (unit: SwingUnit, strength: SwingStrength): MarkFace => ({
  mark: { kind: 'swing', swing: swingMark(unit, strength) },
  label: (t) =>
    t('swing.of', { swing: t(SWING_WORDS[unit]), strength: t(`swing.short.${strength}`) }),
  picture: <StrengthSign strength={strength} />,
})

export const swingFaceAlone = (unit: SwingUnit, strength: SwingStrength): MarkFace => {
  const face = swingFace(unit, strength)
  return {
    ...face,
    picture: (
      <span className="flex flex-col items-center">
        <SwingSign unit={unit} />
        {face.picture}
      </span>
    ),
  }
}

function dynamicName(t: EditorWords, dynamic: Dynamic): string {
  if (dynamic === 'fp' || dynamic === 'pf' || !isPaired(dynamic)) return t(`marks.${dynamic}`)
  const parts = pairedLevels(dynamic)
  return parts
    ? t('marks.paired', { first: t(`marks.${parts[0]}`), second: t(`marks.${parts[1]}`) })
    : dynamic
}

export const dynamicFace = (
  dynamic: Dynamic,
  qualifier: DynamicQualifier | null = null,
): MarkFace => ({
  mark: { kind: 'dynamic', dynamic, ...(qualifier && { qualifier }) },
  label: (t) =>
    qualifier
      ? t('marks.qualified', {
          dynamic: dynamicName(t, dynamic),
          qualifier: QUALIFIER_TEXT[qualifier],
        })
      : dynamicName(t, dynamic),
  picture: (
    <span aria-hidden className="flex flex-col items-center leading-none">
      {qualifier ? (
        <span className={`${SERIF_SIGN} text-sm italic`}>{QUALIFIER_TEXT[qualifier]}</span>
      ) : null}
      {signed(dynamic, PRINTED_SIGN).picture}
    </span>
  ),
})
