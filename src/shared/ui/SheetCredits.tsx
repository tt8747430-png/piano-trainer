import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { CREDITS_GAP, PAGE_HEAD_GAP, PHONE_HEAD_GAP, type SheetCreditLines } from './sheet-credits'
import { useCreditLine, useCreditSides } from './use-credit-line'

/**
 * A score's credits printed under its title over a view's lines (the Player's and the editor's
 * title block): its subtitle centred where it has one, then one quiet line naming who wrote it,
 * "Words: John Newton · Music: New Britain", centred; nothing the learner did not write.
 */
export function SheetCredits({
  credits,
  className,
}: {
  credits: SheetCreditLines
  className?: string
}): ReactNode {
  const { subtitle } = credits
  const line = useCreditLine(credits)
  return (
    <div
      data-slot="sheet-credits"
      style={{ paddingTop: CREDITS_GAP }}
      className={cn('flex flex-col gap-0.5', className)}
    >
      {subtitle ? (
        <p className="text-center font-display text-lg leading-6 text-balance wrap-break-word">
          {subtitle}
        </p>
      ) : null}
      {line ? (
        <p
          // Centred at the boards' 13, 15 from 640px.
          className="text-center font-sans text-footnote/[normal] text-pretty wrap-break-word text-muted-foreground sm:text-subhead/[normal]"
        >
          {line}
        </p>
      ) : null}
    </div>
  )
}

/**
 * A page's credits as the boards' `A4PAGE` prints them, at print size: its subtitle centred under the
 * title, then 16 under it the words at the left margin and the music at the right, the book serif at
 * 13 in ink, an arrangement in italic soft under the music, as an engraver prints "Arr.". On a phone's
 * page (`phone`, the PlayerApp board's) 12 under the title, at 12 on 16.
 */
export function PageCredits({
  credits,
  phone = false,
}: {
  credits: SheetCreditLines
  phone?: boolean
}): ReactNode {
  const { words, music, arranger } = useCreditSides(credits)
  const { subtitle } = credits
  return (
    <div data-slot="sheet-credits" className="flex flex-col">
      {subtitle ? (
        <p
          className="text-center font-display text-lg leading-6 text-balance wrap-break-word"
          style={{ paddingTop: CREDITS_GAP }}
        >
          {subtitle}
        </p>
      ) : null}
      {words.length + music.length > 0 || arranger ? (
        <div
          className={cn(
            'flex justify-between font-display text-foreground',
            phone ? 'gap-4 text-xs/4' : 'gap-6 text-[0.8125rem]/[18px]',
          )}
          style={{ paddingTop: phone ? PHONE_HEAD_GAP : PAGE_HEAD_GAP }}
        >
          <p className="wrap-break-word">
            {words.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <p className="text-end wrap-break-word">
            {music.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
            {arranger ? <i className="block text-muted-foreground">{arranger}</i> : null}
          </p>
        </div>
      ) : null}
    </div>
  )
}
