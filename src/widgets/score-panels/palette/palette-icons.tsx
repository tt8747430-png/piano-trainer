import { MusicSign } from '@piano/ui/music'
import type { ReactNode } from 'react'
import type { BarEdit } from '@/features/edit-score'

function Icon({ children, viewBox = '0 0 24 24' }: { children: ReactNode; viewBox?: string }) {
  return (
    <svg
      aria-hidden
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-full"
    >
      {children}
    </svg>
  )
}

const STAFF = (
  <path d="M2 6 H22 M2 9 H22 M2 12 H22 M2 15 H22 M2 18 H22" strokeWidth="0.9" opacity="0.45" />
)

export type BarKeyEdit = Exclude<
  BarEdit,
  'insertEnd' | 'unroll' | 'trimEnd' | 'removeSystemBreaks' | 'oneSystem'
>

const BAR_ICONS: Readonly<Record<Exclude<BarKeyEdit, 'insert' | 'systemBreak'>, ReactNode>> = {
  insertBefore: (
    <Icon>
      {STAFF}
      <path d="M13 6 V18 M21 6 V18" strokeWidth="1.5" />
      <path d="M7 8 V16 M3 12 H11" strokeWidth="2.25" />
    </Icon>
  ),
  delete: (
    <Icon>
      {STAFF}
      <path d="M3 6 V18 M21 6 V18" strokeWidth="1.5" />
      <path d="M8 8 L16 16 M16 8 L8 16" strokeWidth="2.25" />
    </Icon>
  ),
  split: (
    <Icon>
      {STAFF}
      <path d="M3 6 V18 M21 6 V18" strokeWidth="1.5" />
      <path d="M12 4 V7 M12 10.5 V13.5 M12 17 V20" strokeWidth="2.25" />
    </Icon>
  ),
  join: (
    <Icon>
      {STAFF}
      <path d="M3 6 V18 M21 6 V18" strokeWidth="1.5" />
      <path d="M6 12 H10 M8 10 L10 12 L8 14 M18 12 H14 M16 10 L14 12 L16 14" strokeWidth="2.25" />
    </Icon>
  ),
  newSection: (
    <Icon>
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
    </Icon>
  ),
}

export function BarIcon({ edit }: { edit: Exclude<BarKeyEdit, 'insert' | 'systemBreak'> }) {
  return BAR_ICONS[edit]
}

export function CodaSign() {
  return (
    <Icon>
      <ellipse cx="12" cy="12" rx="5.5" ry="6.5" strokeWidth="2" />
      <path d="M12 2 V22 M3 12 H21" strokeWidth="1.5" />
    </Icon>
  )
}

const LINE_ICONS = {
  slur: (
    <Icon>
      <path d="M4 12 C8 4 16 4 20 12" />
      <ellipse
        cx="5"
        cy="17"
        rx="3.4"
        ry="2.4"
        transform="rotate(-20 5 17)"
        fill="currentColor"
        stroke="none"
      />
      <ellipse
        cx="19"
        cy="17"
        rx="3.4"
        ry="2.4"
        transform="rotate(-20 19 17)"
        fill="currentColor"
        stroke="none"
      />
    </Icon>
  ),
  cresc: (
    <Icon>
      <path d="M21 7 L3 12 L21 17" strokeWidth="2" />
    </Icon>
  ),
  messa: (
    <Icon>
      <path d="M11 7 L2 12 L11 17 M13 7 L22 12 L13 17" strokeWidth="2" />
    </Icon>
  ),
  messaDown: (
    <Icon>
      <path d="M2 7 L11 12 L2 17 M22 7 L13 12 L22 17" strokeWidth="2" />
    </Icon>
  ),
  dim: (
    <Icon>
      <path d="M3 7 L21 12 L3 17" strokeWidth="2" />
    </Icon>
  ),
  '8va': <MusicSign sign={{ octave: '8va' }} />,
  '8vb': <MusicSign sign={{ octave: '8vb' }} />,
  '15ma': <MusicSign sign={{ octave: '15ma' }} />,
  '15mb': <MusicSign sign={{ octave: '15mb' }} />,
  '22ma': <MusicSign sign={{ octave: '22ma' }} />,
  '22mb': <MusicSign sign={{ octave: '22mb' }} />,
  bracket: (
    <Icon>
      <path d="M3 13 V7 H21 V13" strokeWidth="1.8" />
    </Icon>
  ),
  'bracket-dashed': (
    <Icon>
      <path d="M3 13 V7 H21 V13" strokeWidth="1.8" strokeDasharray="3 2" />
    </Icon>
  ),
  'bracket-dotted': (
    <Icon>
      <path d="M3 13 V7 H21 V13" strokeWidth="1.8" strokeDasharray="0.1 3" strokeLinecap="round" />
    </Icon>
  ),
  line: (
    <Icon>
      <path d="M3 12 H21" strokeWidth="1.8" />
    </Icon>
  ),
  'line-dashed': (
    <Icon>
      <path d="M3 12 H21" strokeWidth="1.8" strokeDasharray="3 2" />
    </Icon>
  ),
  'line-arrow': (
    <Icon>
      <path d="M3 12 H16" strokeWidth="1.8" />
      <path d="M21 12 L15 9 V15 Z" fill="currentColor" stroke="none" />
    </Icon>
  ),
  'line-dashed-arrow': (
    <Icon>
      <path d="M3 12 H16" strokeWidth="1.8" strokeDasharray="3 2" />
      <path d="M21 12 L15 9 V15 Z" fill="currentColor" stroke="none" />
    </Icon>
  ),
  'line-wavy': (
    <Icon>
      <path d="M3 12 Q5 9 7 12 T11 12 T15 12 T19 12 T21 12" strokeWidth="1.8" />
    </Icon>
  ),
  'trill-line': (
    <Icon>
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
    </Icon>
  ),
  gliss: (
    <Icon>
      <ellipse cx="4.5" cy="18" rx="2.2" ry="1.6" fill="currentColor" stroke="none" />
      <ellipse cx="19.5" cy="6" rx="2.2" ry="1.6" fill="currentColor" stroke="none" />
      <path d="M6.5 16 q1.5 -3 3 -1.5 t3 -1.5 t3 -1.5 t2 -2.5" />
    </Icon>
  ),
} as const

export function LineSign({ line }: { line: keyof typeof LINE_ICONS }) {
  return LINE_ICONS[line]
}
