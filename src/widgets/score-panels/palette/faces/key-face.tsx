import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { MusicSign } from '@piano/ui/music'
import type { SmuflName } from '@piano/ui/smufl'
import { StrokeIcon } from '../StrokeIcon'
import { FilledIcon } from './face-parts'

export interface KeyFace {
  readonly picture: ReactNode
  readonly span?: 'wide'
  readonly needsNote?: true
}

export const SERIF_SIGN = 'font-score text-lg font-bold leading-none'
export const PRINTED_SIGN = `${SERIF_SIGN} italic`
export const NOTE_GLYPH = 'translate-y-[0.2em] font-sans text-[length:--spacing(7.5)] leading-none'

export const ACCIDENTAL_EM = 34

export const signed = (sign: ReactNode, className: string): KeyFace => ({
  picture: (
    <span aria-hidden className={className}>
      {sign}
    </span>
  ),
})

export const engraved = (sign: SmuflName | readonly SmuflName[], em = 40): KeyFace => ({
  picture: <MusicSign sign={sign} em={em} />,
})

export const iconed = (Icon: LucideIcon): KeyFace => ({
  picture: <Icon aria-hidden className="size-6" />,
})

export const stroked = (d: string, width = 2): KeyFace => ({
  picture: (
    <StrokeIcon width={width}>
      <path d={d} />
    </StrokeIcon>
  ),
})

export const filled = (children: ReactNode): KeyFace => ({
  picture: <FilledIcon>{children}</FilledIcon>,
})

export const staffed = (children: ReactNode): KeyFace =>
  signed(
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-full"
    >
      {children}
    </svg>,
    'size-7',
  )
