import { OctaveLineGlyph } from './palette-glyph'
import type { ReactNode } from 'react'
import type { BarEdit } from '@/features/score-editor'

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

function Word({
  text,
  y = 16,
  size = 11,
  italic = false,
}: {
  text: string
  y?: number
  size?: number
  italic?: boolean
}) {
  return (
    <text
      x="12"
      y={y}
      textAnchor="middle"
      fontFamily="Georgia, serif"
      fontStyle={italic ? 'italic' : 'normal'}
      fontWeight="700"
      fontSize={size}
      fill="currentColor"
      stroke="none"
    >
      {text}
    </text>
  )
}

const FIELD_ICONS = {
  chord: (
    <Icon>
      <rect x="2.5" y="4" width="19" height="16" rx="2.5" strokeWidth="1.5" />
      <Word text="C7" y={16} size={10} />
    </Icon>
  ),
  fingering: (
    <Icon>
      <Word text="3" y={9.5} size={9.5} />
      <ellipse
        cx="12"
        cy="17"
        rx="4.2"
        ry="3"
        transform="rotate(-20 12 17)"
        fill="currentColor"
        stroke="none"
      />
    </Icon>
  ),
  text: (
    <Icon>
      <Word text="Aa" y={13} size={11} italic />
      <path d="M4 19 H20" strokeWidth="1.5" />
    </Icon>
  ),
  tempo: (
    <Icon>
      <ellipse
        cx="6"
        cy="17"
        rx="3"
        ry="2.2"
        transform="rotate(-20 6 17)"
        fill="currentColor"
        stroke="none"
      />
      <path d="M8.7 16.2 V5" strokeWidth="1.4" />
      <path d="M12 10.5 H20 M12 14 H20" strokeWidth="1.4" />
    </Icon>
  ),
} as const

export function FieldIcon({ field }: { field: keyof typeof FIELD_ICONS }) {
  return FIELD_ICONS[field]
}

export type BarKeyEdit = Exclude<BarEdit, 'insertEnd'>

const BAR_ICONS: Readonly<Record<BarKeyEdit, ReactNode>> = {
  insert: (
    <Icon>
      {STAFF}
      <path d="M3 6 V18 M11 6 V18" strokeWidth="1.5" />
      <path d="M17 8 V16 M13 12 H21" strokeWidth="2.25" />
    </Icon>
  ),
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
  newLine: (
    <Icon>
      <path d="M3 6 H20 V12 H5" />
      <path d="M8.5 8.5 L5 12 L8.5 15.5" />
      <path d="M5 18 H14" opacity="0.45" />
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

export function BarIcon({ edit }: { edit: BarKeyEdit }) {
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
  dim: (
    <Icon>
      <path d="M3 7 L21 12 L3 17" strokeWidth="2" />
    </Icon>
  ),
  '8va': <OctaveLineGlyph line="8va" />,
  '8vb': <OctaveLineGlyph line="8vb" />,
  '15ma': <OctaveLineGlyph line="15ma" />,
  '15mb': <OctaveLineGlyph line="15mb" />,
  gliss: (
    <Icon>
      <ellipse cx="4.5" cy="18" rx="2.2" ry="1.6" fill="currentColor" stroke="none" />
      <ellipse cx="19.5" cy="6" rx="2.2" ry="1.6" fill="currentColor" stroke="none" />
      <path d="M6.5 16 q1.5 -3 3 -1.5 t3 -1.5 t3 -1.5 t2 -2.5" />
    </Icon>
  ),
} as const

export function LineIcon({ line }: { line: keyof typeof LINE_ICONS }) {
  return LINE_ICONS[line]
}
