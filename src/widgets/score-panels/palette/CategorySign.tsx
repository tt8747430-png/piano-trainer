import { signatureKey } from '@piano/music'
import { MusicSign } from '@piano/ui/music'
import { MessageSquare } from 'lucide-react'
import { type PaletteCategory } from '@/features/edit-score'
import { type ReactNode } from 'react'
import { cn } from '@piano/ui/lib'
import { SIGN_FACE } from './palette-place'

function BowSigns() {
  return (
    <svg viewBox="0 0 28 16" className="h-4 w-7" fill="none" stroke="currentColor">
      <path d="M2 14V3M10 14V3" strokeWidth="1.5" />
      <path d="M1.25 4h9.5" strokeWidth="4" />
      <path d="M18 2l4 12 4-12" strokeWidth="1.75" strokeLinejoin="round" />
    </svg>
  )
}

const D_MAJOR = signatureKey(2, false)

function KeyOnStaff() {
  return (
    <span className="grid h-7 w-11 place-items-center [&>svg]:h-full">
      <MusicSign sign={{ key: D_MAJOR }} />
    </span>
  )
}

const CATEGORY_SIGN: Record<
  Exclude<PaletteCategory, 'recent'>,
  { sign: ReactNode; face: keyof typeof SIGN_FACE }
> = {
  notes: { sign: <MusicSign sign="metNoteQuarterUp" />, face: 'glyph' },
  pitch: { sign: <MusicSign sign={['accidentalFlat', 'accidentalSharp']} />, face: 'glyph' },
  articulations: { sign: '>', face: 'serif' },
  ornaments: { sign: <MusicSign sign="ornamentTrill" />, face: 'glyph' },
  dynamics: { sign: <MusicSign sign="dynamicForte" />, face: 'glyph' },
  bars: { sign: '\u{1D101}', face: 'music' },
  tempo: {
    sign: (
      <span className="font-score text-lg">
        <MusicSign sign={{ note: '4' }} />=
      </span>
    ),
    face: 'glyph',
  },
  clef: { sign: <MusicSign sign="gClef" em={15} />, face: 'glyph' },
  key: { sign: <KeyOnStaff />, face: 'glyph' },
  time: { sign: '4/4', face: 'serif' },
  repeats: { sign: '\u{1D106}', face: 'music' },
  holds: { sign: <MusicSign sign="fermataAbove" />, face: 'glyph' },
  techniques: { sign: <BowSigns />, face: 'glyph' },
  lines: { sign: '↗', face: 'sans' },
  comments: { sign: <MessageSquare aria-hidden className="size-4" />, face: 'glyph' },
  text: { sign: 'Aa', face: 'sans' },
}

export function CategorySign({
  category,
  className,
}: {
  category: Exclude<PaletteCategory, 'recent'>
  className: string
}) {
  const { sign, face } = CATEGORY_SIGN[category]
  return (
    <span aria-hidden className={cn(SIGN_FACE[face], className)}>
      {sign}
    </span>
  )
}
