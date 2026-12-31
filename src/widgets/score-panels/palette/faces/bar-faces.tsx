import type { ReactNode } from 'react'
import { LocateFixed } from 'lucide-react'
import type { CommandId } from '@/features/edit-score'
import { FilledIcon, Stroke } from './face-parts'
import { filled, iconed, SERIF_SIGN, signed, staffed, stroked, type KeyFace } from './key-face'
import { InsertSign } from './live-signs'

const FAINT_STAFF = (
  <path d="M2 6h20v.6H2zM2 9h20v.6H2zM2 12h20v.6H2zM2 15h20v.6H2zM2 18h20v.6H2z" opacity=".45" />
)

const STAFF = (
  <path d="M2 6 H22 M2 9 H22 M2 12 H22 M2 15 H22 M2 18 H22" strokeWidth="0.9" opacity="0.45" />
)

const barred = (barlines: string, sign: string): KeyFace =>
  staffed(
    <>
      {STAFF}
      <path d={barlines} strokeWidth="1.5" />
      <path d={sign} strokeWidth="2.25" />
    </>,
  )

const WHOLE_BAR = 'M3 6 V18 M21 6 V18'

const chordStack = (at: number, more: ReactNode): KeyFace =>
  filled(
    <>
      {[19.6, 14.6, 9.6].map((y) => (
        <path
          key={y}
          d={`M${at} ${y}c-.5-1.1.6-2.4 2.3-3s3.3-.2 3.8.9-.6 2.4-2.3 3-3.3.2-3.8-.9Z`}
        />
      ))}
      {more}
    </>,
  )

type StaffRow = 0 | 1 | 2

const staffRow = (row: StaffRow, to: number) =>
  [3, 5.5, 8].map((y) => `M3 ${y + row * 7}H${to}`).join('')

const addedStaff = (added: StaffRow, hand: StaffRow, other: StaffRow): KeyFace =>
  staffed(
    <>
      <path d={staffRow(other, 21)} strokeWidth="1.25" opacity="0.45" />
      <path d={staffRow(hand, 21)} strokeWidth="1.25" />
      <path d={staffRow(added, 12)} strokeWidth="1.25" />
      <path
        d={`M18 ${2.5 + added * 7}v6M15 ${5.5 + added * 7}h6`}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </>,
  )

export const BAR_FACES = {
  'score/bar-rest': {
    span: 'wide',
    picture: (
      <FilledIcon>
        {FAINT_STAFF}
        <rect x="8" y="9" width="8" height="3" />
      </FilledIcon>
    ),
  },
  'score/bar-before': barred('M13 6 V18 M21 6 V18', 'M7 8 V16 M3 12 H11'),
  'score/bar-after': { span: 'wide', picture: <InsertSign /> },
  'score/bar-delete': barred(WHOLE_BAR, 'M8 8 L16 16 M16 8 L8 16'),
  'score/bar-split': barred(WHOLE_BAR, 'M12 4 V7 M12 10.5 V13.5 M12 17 V20'),
  'score/bar-join': barred(
    WHOLE_BAR,
    'M6 12 H10 M8 10 L10 12 L8 14 M18 12 H14 M16 10 L14 12 L16 14',
  ),
  'score/trim-end': stroked('M3 6v12 M10 6v12 M21 6v12 M13.5 9.5l5 5 M18.5 9.5l-5 5', 1.5),
  'score/system-break': signed('↵', 'text-lg font-semibold'),
  'score/remove-system-breaks': stroked('M19 6v5a3 3 0 0 1-3 3H6 M9 11l-3 3 3 3 M4 20L20 4', 1.5),
  'score/frame-break': stroked('M6 3h8l4 4v14H6z M14 3v4h4 M15 11v4h-6 M11 13l-2 2 2 2', 1.5),
  'score/movement': stroked('M4 5v14 M8 5v14 M13 12h7 M17 9l3 3-3 3', 1.5),
  'score/uncounted': stroked('M3 6 V18 M21 6 V18 M9 9 h3 v7 M9 16 h6 M6 19 L18 5', 1.5),
  'score/new-section': staffed(
    <>
      <path d="M3 6 V18" strokeWidth="1.25" />
      <path d="M5.5 6 V18" strokeWidth="2.5" strokeLinecap="butt" />
      <rect x="9" y="5" width="12" height="14" rx="1.5" strokeWidth="1.5" />
      <text
        x="15"
        y="16.2"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontWeight="700"
        fontSize="10"
        fill="currentColor"
        stroke="none"
      >
        A
      </text>
    </>,
  ),
  'score/fill-slashes': filled(
    <>
      {FAINT_STAFF}
      <path d="M3 15.5l4-6h2l-4 6zM10 15.5l4-6h2l-4 6zM17 15.5l4-6h1.2l-3.4 6z" />
    </>,
  ),
  'score/realize': chordStack(7, <Stroke d="M13 18.5V3M18 4.5a2.6 2.6 0 1 0 0 4" width={1.5} />),
  'score/name-chords': chordStack(
    4,
    <Stroke d="M10 18.5V3M18 19V6M14.5 9.5L18 6l3.5 3.5" width={1.5} />,
  ),
  'score/reset-bar-positions': iconed(LocateFixed),
  'score/ossia-add': stroked('M3 4h9M3 6.5h9M3 9h9M3 13.5h18M3 16.5h18M3 19.5h18', 1.5),
  'score/ossia-swap': stroked(
    'M3 4h9M3 6.5h9M3 9h9M3 15h12M3 19h12M18.5 4v15M16.5 6l2-2 2 2M16.5 17l2 2 2-2',
    1.5,
  ),
  'score/ossia-remove': stroked(
    'M3 4h9M3 6.5h9M3 9h9M3 13.5h18M3 16.5h18M3 19.5h18M15 3.5l5 5M20 3.5l-5 5',
    1.5,
  ),
  'score/extra-staff-rh-above': addedStaff(0, 1, 2),
  'score/extra-staff-rh-below': addedStaff(1, 0, 2),
  'score/extra-staff-lh-above': addedStaff(1, 2, 0),
  'score/extra-staff-lh-below': addedStaff(2, 1, 0),
  'score/extra-staff-remove': stroked(
    `${staffRow(0, 21)}${staffRow(1, 12)}${staffRow(2, 21)}M15.5 10l5 5M20.5 10l-5 5`,
    1.25,
  ),
  'score/field-bars': signed('+4…', SERIF_SIGN),
} as const satisfies Partial<Readonly<Record<CommandId, KeyFace>>>

export const REPEAT_FACES = {
  'score/unroll': stroked(
    'M3 6v12 M6 6v12 M8.5 10.5v.01 M8.5 13.5v.01 M12 12h9 M18 9l3 3-3 3',
    1.5,
  ),
  'score/field-repeats': signed('D.C.…', SERIF_SIGN),
} as const satisfies Partial<Readonly<Record<CommandId, KeyFace>>>
