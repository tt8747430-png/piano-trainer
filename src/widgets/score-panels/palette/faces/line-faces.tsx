import type { CommandId } from '@/features/edit-score'
import { cn } from '@piano/ui/lib'
import { PRINTED_SIGN, SERIF_SIGN, signed, staffed, type KeyFace } from './key-face'

const lined = (d: string, dash?: string): KeyFace =>
  staffed(<path d={d} strokeWidth="1.8" strokeDasharray={dash} />)

const filled = (d: string): KeyFace => staffed(<path d={d} fill="currentColor" stroke="none" />)

const hairpin = (d: string): KeyFace => staffed(<path d={d} strokeWidth="2" />)

const arrowed = (dash?: string): KeyFace =>
  staffed(
    <>
      <path d="M3 12 H16" strokeWidth="1.8" strokeDasharray={dash} />
      <path d="M21 12 L15 9 V15 Z" fill="currentColor" stroke="none" />
    </>,
  )

const SQUARE = 'M3 13 V7 H21 V13'
const STRAIGHT = 'M3 12 H21'

const gliding = (d: string, dash?: string, head?: string) =>
  staffed(
    <>
      <ellipse cx="4.5" cy="18" rx="2.2" ry="1.6" fill="currentColor" stroke="none" />
      <ellipse cx="19.5" cy="6" rx="2.2" ry="1.6" fill="currentColor" stroke="none" />
      <path d={d} strokeDasharray={dash} />
      {head ? <path d={head} fill="currentColor" stroke="none" /> : null}
    </>,
  )

const SLANT = 'M7 16L17 8'
const SHORT_SLANT = 'M7 16L14 10.4'
const SLANT_HEAD = 'M17 8L11.8 9.2L14.6 12.6Z'
const SLANTED_WAVE = 'M6.5 16 q1.5 -3 3 -1.5 t3 -1.5 t3 -1.5 t2 -2.5'

export const LINE_FACES = {
  'score/line-bracket': lined(SQUARE),
  'score/line-bracket-dashed': lined(SQUARE, '3 2'),
  'score/line-bracket-dotted': lined(SQUARE, '0.1 3'),
  'score/line-bracket-start': lined('M3 13 V7 H21'),
  'score/line-bracket-end': lined('M3 7 H21 V13'),
  'score/line-line': lined(STRAIGHT),
  'score/line-line-dashed': lined(STRAIGHT, '3 2'),
  'score/line-line-arrow': arrowed(),
  'score/line-line-dashed-arrow': arrowed('3 2'),
  'score/line-line-wavy': lined('M3 12 Q5 9 7 12 T11 12 T15 12 T19 12 T21 12'),
  'score/line-line-thick': filled('M3 10 H21 V14 H3 Z'),
  'score/line-line-widening': filled('M3 12 L21 9 V15 Z'),
  'score/line-line-narrowing': filled('M21 12 L3 9 V15 Z'),
  'score/line-noteLine': gliding(SLANT),
  'score/line-noteLine-dashed': gliding(SLANT, '2.5 1.8'),
  'score/line-noteLine-arrow': gliding(SHORT_SLANT, undefined, SLANT_HEAD),
  'score/line-noteLine-dashed-arrow': gliding(SHORT_SLANT, '2.5 1.8', SLANT_HEAD),
  'score/line-noteLine-wavy': gliding(SLANTED_WAVE),
  'score/field-lineWords': signed('Aa –', 'text-sm font-semibold leading-none whitespace-nowrap'),
} as const satisfies Partial<Readonly<Record<CommandId, KeyFace>>>

const worded = (words: string): KeyFace =>
  signed(words, 'font-score font-bold text-center text-sm leading-tight italic')

export const DYNAMIC_FACES = {
  'score/line-cresc': hairpin('M21 7 L3 12 L21 17'),
  'score/line-dim': hairpin('M3 7 L21 12 L3 17'),
  'score/line-messa': hairpin('M11 7 L2 12 L11 17 M13 7 L22 12 L13 17'),
  'score/line-messaDown': hairpin('M2 7 L11 12 L2 17 M22 7 L13 12 L22 17'),
  'score/span-flag-words': worded('cresc.'),
  'score/span-flag-poco': worded('poco'),
  'score/span-flag-molto': worded('molto'),
  'score/span-flag-pocoAPoco': worded('poco a poco'),
  'score/field-dynamic': signed('f…', cn(PRINTED_SIGN, 'font-semibold')),
} as const satisfies Partial<Readonly<Record<CommandId, KeyFace>>>

export const ORNAMENT_FACES = {
  'score/trill': signed('tr', PRINTED_SIGN),
  'score/line-trill-line': staffed(
    <>
      <text
        x="2"
        y="15"
        fontSize="9"
        fontStyle="italic"
        fontWeight="700"
        fill="currentColor"
        stroke="none"
      >
        tr
      </text>
      <path d="M11 12 Q12.5 9.5 14 12 T17 12 T20 12 T22 12" strokeWidth="1.6" />
    </>,
  ),
  'score/line-gliss': gliding(SLANT),
  'score/line-gliss-wavy': gliding(SLANTED_WAVE),
  'score/field-ornaments': signed('tr…', SERIF_SIGN),
} as const satisfies Partial<Readonly<Record<CommandId, KeyFace>>>
