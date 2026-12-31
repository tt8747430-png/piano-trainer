import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  ArrowUpDown,
  Merge,
  Replace,
  RotateCw,
  Shuffle,
  Split,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { MusicSign } from '@piano/ui/music'
import type { SmuflName } from '@piano/ui/smufl'
import type { CommandId } from '@/features/edit-score'
import type { OctaveLine } from '@piano/music'
import { Head, SmallSign, Stroke } from './face-parts'
import {
  ACCIDENTAL_EM,
  filled,
  iconed,
  SERIF_SIGN,
  signed,
  stroked,
  type KeyFace,
} from './key-face'

const accidentals = (...sign: readonly SmuflName[]): KeyFace => ({
  picture: <MusicSign sign={sign} em={ACCIDENTAL_EM} />,
})

const octave = (line: OctaveLine): KeyFace =>
  signed(<MusicSign sign={{ octave: line }} />, 'size-7')

const scaled = (by: string): KeyFace =>
  signed(
    <>
      <MusicSign sign={{ note: '4' }} />
      {by}
    </>,
    'font-score text-lg leading-none',
  )

const moved = (up: boolean, by: ReactNode, arrow = 'size-4'): KeyFace => {
  const Arrow = up ? ArrowUp : ArrowDown
  return signed(
    <>
      <Arrow className={arrow} strokeWidth={2.5} />
      {by}
    </>,
    'flex items-center gap-px leading-none',
  )
}

const step = (up: boolean): KeyFace =>
  moved(
    up,
    <svg viewBox="0 0 24 24" className="size-6" fill="currentColor">
      <Head cx={7} cy={up ? 16 : 9} />
      <Head cx={17} cy={up ? 9 : 16} />
    </svg>,
  )

const octaveMove = (up: boolean): KeyFace =>
  moved(
    up,
    <span className="font-score text-sm leading-none font-bold italic">8ve</span>,
    'size-3.5',
  )

const crossed = (up: boolean): KeyFace =>
  filled(
    <>
      <rect x="2" y={up ? 2.8 : 19.8} width="20" height="1.4" rx="0.7" />
      <Head cx={8} cy={up ? 17.5 : 9.5} />
      <rect x="11.4" y={up ? 9 : 2.5} width="1.4" height={up ? 8 : 6.5} />
      <Stroke d={up ? 'M18 15V6m-2.5 2.5L18 6l2.5 2.5' : 'M18 9v9m-2.5-2.5L18 18l2.5-2.5'} />
    </>,
  )

const stemmed = (up: boolean): KeyFace =>
  filled(
    <>
      <ellipse
        cx="11"
        cy={up ? 17 : 7}
        rx="4.2"
        ry="3"
        transform={`rotate(-20 11 ${up ? 17 : 7})`}
      />
      <Stroke d={up ? 'M14.6 16V3' : 'M7.4 8v13'} width={1.6} />
    </>,
  )

const beamed = (rest: ReactNode): KeyFace =>
  filled(
    <>
      <Head cx={7.5} cy={18} />
      <rect x="10.6" y="4" width="1.4" height="14" />
      <Head cx={17} cy={18} />
      <rect x="20.1" y="4" width="1.4" height="14" />
      <path d="M10.6 4h10.9v3H10.6z" />
      {rest}
    </>,
  )

const headed = (head: ReactNode): KeyFace =>
  filled(
    <>
      {head}
      <rect x="12.1" y="3" width="1.4" height="15" />
    </>,
  )

const bracketedSharp = (opens: string, closes: string): KeyFace =>
  signed(
    <>
      {opens}
      <SmallSign sign="accidentalSharp" />
      {closes}
    </>,
    'flex items-center font-score text-lg leading-none',
  )

const bracketedHead = (brackets: string): KeyFace =>
  headed(
    <>
      <Head cx={9} cy={18} />
      <path d={brackets} fill="none" stroke="currentColor" strokeWidth="1.4" />
    </>,
  )

const beamlets = (d: string): KeyFace => filled(<Stroke d={d} width={1.6} />)

export const PITCH_FACES = {
  'score/accidental-doubleFlat': accidentals('accidentalDoubleFlat'),
  'score/accidental-doubleSharp': accidentals('accidentalDoubleSharp'),
  'score/accidental-tripleFlat': accidentals('accidentalDoubleFlat', 'accidentalFlat'),
  'score/accidental-tripleSharp': accidentals('accidentalSharp', 'accidentalDoubleSharp'),
  'score/courtesy': bracketedSharp('(', ')'),
  'score/courtesy-square': bracketedSharp('[', ']'),
  'score/remove-accidentals': stroked('M9 5v12M13 4v12M6 10l10-2M6 15l10-2M4 20L20 4'),
  'score/flag-uncautioned': filled(
    <path
      d="M7 5c-3 4-3 10 0 14M17 5c3 4 3 10 0 14M10.5 7v10M13.5 6.5v10M8.5 10.5l7-1.5M8.5 14.5l7-1.5M4 20L20 4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />,
  ),
  'score/step-up': step(true),
  'score/step-down': step(false),
  'score/semitone-up': moved(true, <SmallSign sign="accidentalSharp" />),
  'score/semitone-down': moved(false, <SmallSign sign="accidentalFlat" />),
  'score/octave-up': octaveMove(true),
  'score/octave-down': octaveMove(false),
  'score/field-interval': signed('+3…', SERIF_SIGN),
  'score/field-moveBy': signed('→…', SERIF_SIGN),
  'score/cross-up': crossed(true),
  'score/cross-down': crossed(false),
  'score/stem-up': stemmed(true),
  'score/stem-down': stemmed(false),
  'score/line-8va': octave('8va'),
  'score/line-8vb': octave('8vb'),
  'score/line-15ma': octave('15ma'),
  'score/line-15mb': octave('15mb'),
  'score/line-22ma': octave('22ma'),
  'score/line-22mb': octave('22mb'),
  'score/beam-auto': filled(
    <>
      <path d="M3 18.5a2.6 1.9 -20 1 0 5.2 -1a2.6 1.9 -20 1 0 -5.2 1z M13 18.5a2.6 1.9 -20 1 0 5.2 -1a2.6 1.9 -20 1 0 -5.2 1z" />
      <Stroke d="M8.2 17V5.5 M18.2 17V5.5" width={1.5} />
      <Stroke d="M8.2 5.5h2.4 M12.2 5.5h2.4 M16.2 5.5h2" width={2.4} />
    </>,
  ),
  'score/beam-start': beamed(<rect x="2" y="3" width="1.6" height="18" />),
  'score/beam-secondary': beamed(<path d="M10.6 9h4v2.6h-4zM17.5 9h4v2.6h-4z" />),
  'score/beam-join': filled(
    <>
      <Head cx={5.5} cy={18} />
      <rect x="8.6" y="4" width="1.4" height="14" />
      <Head cx={16} cy={18} />
      <rect x="19.1" y="4" width="1.4" height="14" />
      <path d="M8.6 4h11.9v3H8.6z" />
    </>,
  ),
  'score/beam-break': filled(
    <>
      <Head cx={9} cy={18} />
      <rect x="12.1" y="4" width="1.4" height="14" />
      <Stroke d="M12.8 4c0 3.5 5 4.5 4.6 9" />
    </>,
  ),
  'score/flag-featherAccel': beamlets('M4 18V7M20 18V4M4 7L20 4M4 7.5L20 8M4 8L20 12'),
  'score/flag-featherRit': beamlets('M4 18V4M20 18V7M4 4L20 7M4 8L20 7.5M4 12L20 8'),
  'score/flag-beamCentred': beamlets('M4 12L20 12M6 12V5M11 12V19M15 12V6M19 12V18'),
  'score/flag-beamletLeft': beamlets('M4 8L20 8M6 8V19M18 8V19M11 12L18 12'),
  'score/flag-beamletRight': beamlets('M4 8L20 8M6 8V19M18 8V19M6 12L13 12'),
  'score/regroup': filled(
    <>
      <Head cx={5.5} cy={18} />
      <rect x="8.6" y="7" width="1.4" height="11" />
      <Head cx={14} cy={18} />
      <rect x="17.1" y="7" width="1.4" height="11" />
      <path d="M8.6 7h9.9v2.6H8.6z" />
      <Stroke d="M6 4.5a6 6 0 0 1 10.5-1.2M17 1v2.6h-2.6" width={1.5} />
    </>,
  ),
  'score/retrograde': iconed(ArrowLeftRight),
  'score/invert': iconed(ArrowUpDown),
  'score/rotate-left': iconed(RotateCw),
  'score/transform-scale': iconed(Shuffle),
  'score/map-pitches': iconed(Replace),
  'score/halve': scaled('÷2'),
  'score/double': scaled('×2'),
  'score/explode': iconed(Split),
  'score/implode': iconed(Merge),
  'score/notehead-normal': headed(<Head cx={9} cy={18} />),
  'score/notehead-cross': headed(
    <path d="M5.5 14.5l7 7m0-7l-7 7" stroke="currentColor" strokeWidth="1.8" />,
  ),
  'score/notehead-diamond': headed(
    <path d="M9 14l3.5 4-3.5 4-3.5-4z" fill="none" stroke="currentColor" strokeWidth="1.6" />,
  ),
  'score/notehead-slash': headed(<path d="M4.5 21.5l9-7" stroke="currentColor" strokeWidth="3" />),
  'score/notehead-triangle': headed(<path d="M9 14.2l4 7.3H5z" />),
  'score/notehead-square': headed(<path d="M5.5 14.5h7v7h-7z" />),
  'score/notehead-bracketed': bracketedHead('M3.6 13.2q-2.2 4.8 0 9.6M15.2 13.2q2.2 4.8 0 9.6'),
  'score/notehead-square-bracketed': bracketedHead('M4.4 13.4H2.6v9.2h1.8M14.6 13.4h1.8v9.2h-1.8'),
  'score/rhythm-slash': filled(
    <>
      <path d="M4 18l4-6h2l-4 6zM13 18l4-6h2l-4 6z" />
      <path d="M9.3 12.6V3h1v9zM18.3 12.6V3h1v9zM9.3 3h10v2h-10z" />
    </>,
  ),
} as const satisfies Partial<Readonly<Record<CommandId, KeyFace>>>
