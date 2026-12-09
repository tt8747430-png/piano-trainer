import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { usePageText } from './page-text'
import { CREDITS_GAP, PAGE_HEAD_GAP, PHONE_HEAD_GAP, type SheetCreditLines } from './sheet-credits'
import { useCreditLine, useCreditSides } from './use-credit-line'

export function SheetCredits({
  credits,
  className,
}: {
  credits: SheetCreditLines
  className?: string
}): ReactNode {
  const { subtitle } = credits
  const line = useCreditLine(credits)
  const text = usePageText()
  return (
    <div
      data-slot="sheet-credits"
      style={{ ...text, paddingTop: CREDITS_GAP }}
      className={cn('flex flex-col gap-0.5', className)}
    >
      {subtitle ? (
        <p className="text-center font-(family-name:--page-text-font) text-lg leading-6 text-balance wrap-break-word">
          {subtitle}
        </p>
      ) : null}
      {line ? (
        <p className="text-center font-sans text-footnote/[normal] text-pretty wrap-break-word text-muted-foreground sm:text-subhead/[normal]">
          {line}
        </p>
      ) : null}
    </div>
  )
}

export function PageCredits({
  credits,
  phone = false,
}: {
  credits: SheetCreditLines
  phone?: boolean
}): ReactNode {
  const { words, music, arranger } = useCreditSides(credits)
  const { subtitle } = credits
  const text = usePageText()
  return (
    <div data-slot="sheet-credits" style={text} className="flex flex-col">
      {subtitle ? (
        <p
          className="text-center font-(family-name:--page-text-font) text-lg leading-6 text-balance wrap-break-word"
          style={{ paddingTop: CREDITS_GAP }}
        >
          {subtitle}
        </p>
      ) : null}
      {words.length + music.length > 0 || arranger ? (
        <div
          className={cn(
            'flex justify-between font-(family-name:--page-text-font) text-foreground',
            phone
              ? 'gap-4 text-[calc(0.75rem*var(--credit-scale))]/[1.33]'
              : 'gap-6 text-[calc(0.8125rem*var(--credit-scale))]/[1.385]',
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
