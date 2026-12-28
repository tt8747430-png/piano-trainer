import { ArrowLeftRight, EyeOff, KeyRound } from 'lucide-react'
import type { CommandId } from '@/features/edit-score'
import { cn } from '@piano/ui/lib'
import { iconed, PRINTED_SIGN, SERIF_SIGN, signed, type KeyFace } from './key-face'

const lettered = (sign: string, look: string): KeyFace =>
  signed(sign, cn('font-score text-lg', look))

const framed = (sign: string, frame: string): KeyFace =>
  signed(sign, cn('grid h-6 place-items-center border-current', frame))

export const TEXT_FACES = {
  'score/field-lyrics': signed('la', PRINTED_SIGN),
  'score/field-chord': signed('C⁷', SERIF_SIGN),
  'score/rename-chord': signed(
    <>
      <span className={SERIF_SIGN}>C⁶</span>
      <ArrowLeftRight className="size-3!" strokeWidth={2.5} />
    </>,
    'flex items-center gap-px',
  ),
  'score/chord-brackets': signed('(C)', SERIF_SIGN),
  'score/hide-chord': iconed(EyeOff),
  'score/answer': iconed(KeyRound),
  'score/numeral': { ...signed('IV', SERIF_SIGN), needsNote: true },
  'score/nashville': { ...signed('4', SERIF_SIGN), needsNote: true },
  'score/field-text': signed('Aa', 'text-lg font-semibold leading-none'),
  'score/text-box': framed('Aa', 'rounded-inner border-[1.5px] px-1 font-score text-sm italic'),
  'score/bold': lettered('B', 'font-bold'),
  'score/italic': lettered('I', 'italic'),
  'score/underline': lettered('U', 'underline underline-offset-2'),
  'score/strikethrough': lettered('S', 'line-through'),
  'score/text-erase': lettered('A', 'rounded-inner bg-muted px-1 italic'),
  'score/text-below': lettered('A↓', ''),
  'score/text-system': framed('Aa', 'border-t-[1.5px] px-1 font-score text-sm italic'),
  'score/field-figures': signed('⁶₄', SERIF_SIGN),
  'score/rehearsal-mark': framed(
    'A',
    'w-6 rounded-inner border-[1.5px] font-sans text-sm font-semibold',
  ),
} as const satisfies Partial<Readonly<Record<CommandId, KeyFace>>>
