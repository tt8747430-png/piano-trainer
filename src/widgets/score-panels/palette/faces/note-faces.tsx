import { ArrowLeftRight, Lock, MousePointer2, Pointer, Scissors } from 'lucide-react'
import { MusicSign } from '@piano/ui/music'
import type { SmuflName } from '@piano/ui/smufl'
import { VALUE_GLYPHS, type CommandId } from '@/features/edit-score'
import type { NoteValue, TupletCount } from '@piano/music/notation'
import { FilledIcon, Head, SmallSign, Stroke } from './face-parts'
import {
  ACCIDENTAL_EM,
  engraved,
  filled,
  iconed,
  NOTE_GLYPH,
  SERIF_SIGN,
  signed,
  stroked,
  type KeyFace,
} from './key-face'
import { DottedValue, GraceSign } from './live-signs'

const valued = (value: NoteValue): KeyFace => ({
  picture: (
    <span aria-hidden data-slot="note-value" className={NOTE_GLYPH}>
      {VALUE_GLYPHS[value]}
    </span>
  ),
})

const accidental = (sign: SmuflName): KeyFace => engraved(sign, ACCIDENTAL_EM)

const tuplet = (num: TupletCount): KeyFace => ({ picture: <MusicSign sign={{ tuplet: num }} /> })

const NEW_VOICE: KeyFace = {
  picture: (
    <FilledIcon>
      <Head cx={6} cy={18} soft />
      <rect x="9.4" y="5" width="1.4" height="13" opacity="0.45" />
      <Head cx={13} cy={12} />
      <rect x="16.4" y="1.5" width="1.4" height="10.5" />
      <Stroke d="M20 16v6m-3-3h6" />
    </FilledIcon>
  ),
}

export const NOTE_FACES = {
  'score/value-breve': valued(0.5),
  'score/value-whole': valued(1),
  'score/value-half': valued(2),
  'score/value-quarter': valued(4),
  'score/value-eighth': valued(8),
  'score/value-sixteenth': valued(16),
  'score/value-thirtySecond': valued(32),
  'score/value-sixtyFourth': valued(64),
  'score/value-hundredTwentyEighth': valued(128),
  'score/dot': { picture: <DottedValue /> },
  'score/rest-input': engraved('restQuarter', 34),
  'score/tie': stroked('M3 10 C8 16 16 16 21 10'),
  'score/scissors': iconed(Scissors),
  'score/grace': { picture: <GraceSign /> },
  'score/repeat': engraved('repeat1Bar', 34),
  'score/tuplet-2': tuplet(2),
  'score/tuplet-3': tuplet(3),
  'score/tuplet-4': tuplet(4),
  'score/tuplet-5': tuplet(5),
  'score/tuplet-6': tuplet(6),
  'score/tuplet-7': tuplet(7),
  'score/tuplet-8': tuplet(8),
  'score/tuplet-9': tuplet(9),
  'score/field-tuplet': signed('5:3…', SERIF_SIGN),
  'score/accidental-natural': accidental('accidentalNatural'),
  'score/accidental-flat': accidental('accidentalFlat'),
  'score/accidental-sharp': accidental('accidentalSharp'),
  'score/respell': signed(
    <>
      <SmallSign sign="accidentalFlat" />
      <ArrowLeftRight className="size-3" strokeWidth={2.5} />
      <SmallSign sign="accidentalSharp" />
    </>,
    'flex items-center',
  ),
  'score/select-tool': iconed(MousePointer2),
  'score/note-input': filled(
    <>
      <Head cx={7} cy={17} />
      <rect x="10.4" y="4" width="1.4" height="13" />
      <Stroke d="M18 13v7m-3.5-3.5h7" />
    </>,
  ),
  'score/add-on-drag': iconed(Pointer),
  'score/pitch-first': filled(
    <>
      <Head cx={13} cy={17} />
      <rect x="16.4" y="4" width="1.4" height="13" />
      <Stroke d="M5 4v15M2.5 6.5 5 4l2.5 2.5m-5 10L5 19l2.5-2.5" />
    </>,
  ),
  'score/chord-input': filled(
    <>
      <Head cx={9} cy={18} />
      <Head cx={9} cy={12.5} />
      <Head cx={9} cy={7} soft />
      <rect x="12.4" y="2" width="1.4" height="16" />
    </>,
  ),
  'score/insert': filled(
    <>
      <Stroke d="M4 3v18M4 12h5" />
      <Head cx={14} cy={17} />
      <rect x="17.4" y="4" width="1.4" height="13" />
    </>,
  ),
  'score/lock-duration': iconed(Lock),
  'score/force-input': filled(
    <>
      <Head cx={12} cy={17} />
      <rect x="15.4" y="7" width="1.4" height="10" />
      <Stroke d="M5 4h14M5 4v4M19 4v4" />
    </>,
  ),
  'score/new-voice': NEW_VOICE,
  'score/new-slash-voice': NEW_VOICE,
  'score/next-voice': filled(
    <>
      <Head cx={10} cy={8.5} />
      <rect x="13.4" y="1.5" width="1.4" height="7" />
      <Head cx={14} cy={15.5} soft />
      <rect x="10.1" y="15.5" width="1.4" height="7" opacity="0.45" />
    </>,
  ),
  'score/flag-cue': filled(
    <>
      <ellipse cx="11" cy="17" rx="2.4" ry="1.7" transform="rotate(-20 11 17)" />
      <rect x="12.6" y="9" width="1.1" height="8" />
    </>,
  ),
  'score/flag-laissezVibrer': filled(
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
    </>,
  ),
  'score/flag-forced': filled(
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
    </>,
  ),
  'score/flag-mute': filled(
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
    </>,
  ),
  'score/flag-tieDashed': filled(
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
    </>,
  ),
  'score/flag-fingerEditorial': filled(
    <>
      <path
        d="M8 4.5H5.5v15H8M16 4.5h2.5v15H16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="12" y="16.5" textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor">
        3
      </text>
    </>,
  ),
  'score/flag-fingerCautionary': filled(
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
    </>,
  ),
  'score/flag-trillUpper': filled(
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
    </>,
  ),
  'score/span-flag-dashed': filled(<Stroke d="M4 15c4-6 12-6 16 0" dash="2.6 2" />),
  'score/span-flag-editorial': filled(<Stroke d="M4 15c4-6 12-6 16 0M12 6.5v8" />),
  'score/span-flag-niente': filled(
    <>
      <circle cx="5.5" cy="12" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <Stroke d="M8 12L20 7M8 12L20 17" width={1.6} />
    </>,
  ),
  'score/extend-to-next': stroked('M3 12h13M13 8l4 4-4 4M20 5v14'),
  'score/shorten-to-next': stroked('M3 12h8M8 8l4 4-4 4M14 5v14M17 12h4'),
} as const satisfies Partial<Readonly<Record<CommandId, KeyFace>>>
