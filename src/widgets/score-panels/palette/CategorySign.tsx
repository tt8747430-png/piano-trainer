import { signatureKey } from '@piano/music'
import { MusicSign } from '@piano/ui/music'
import { ListChecks, MessageSquare } from 'lucide-react'
import { type PaletteCategory } from '@/features/edit-score'
import { type ReactNode } from 'react'
import { cn } from '@piano/ui/lib'
import { StrokeIcon } from './StrokeIcon'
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

function Barlines({ d, thick, dots = false }: { d: string; thick?: string; dots?: boolean }) {
  return (
    <StrokeIcon width={1.25}>
      <path d={d} />
      {thick ? <path d={thick} strokeWidth="3" strokeLinecap="butt" /> : null}
      {dots ? <path d="M15 10 h0 M15 14 h0" strokeWidth="2.5" /> : null}
    </StrokeIcon>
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
  bars: { sign: <Barlines d="M9.75 5 V19 M14.25 5 V19" />, face: 'glyph' },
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
  repeats: { sign: <Barlines d="M10.5 5 V19" thick="M6.5 5 V19" dots />, face: 'glyph' },
  holds: { sign: <MusicSign sign="fermataAbove" />, face: 'glyph' },
  techniques: { sign: <BowSigns />, face: 'glyph' },
  lines: { sign: '↗', face: 'sans' },
  comments: { sign: <MessageSquare aria-hidden className="size-4" />, face: 'glyph' },
  proofreading: { sign: <ListChecks aria-hidden className="size-4" />, face: 'glyph' },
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
