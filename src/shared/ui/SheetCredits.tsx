import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { usePageText } from './page-text'
import { CREDITS_GAP, PAGE_HEAD_GAP, PHONE_HEAD_GAP, type SheetCreditLines } from './sheet-credits'
import { InlineText } from './InlineText'
import { CREDITS_SHIFT } from './score/label-shifts'
import { useHeadShift } from './use-head-shift'
import {
  printedPart,
  useCreditLinePartsOf,
  useCreditPartsOf,
  type CreditField,
  type CreditPart,
} from './use-credit-line'

export type CreditEdit = (field: CreditField | 'subtitle', text: string) => void

function Part({ part, edit }: { part: CreditPart; edit?: CreditEdit }) {
  if (!edit) return printedPart(part)
  return (
    <>
      {part.before}
      <InlineText
        value={part.names}
        label={printedPart(part)}
        onCommit={(text) => edit(part.field, text)}
      />
      {part.after}
    </>
  )
}

function Subtitle({ text, edit }: { text: string; edit?: CreditEdit }) {
  return edit ? (
    <InlineText value={text} label={text} onCommit={(typed) => edit('subtitle', typed)} />
  ) : (
    text
  )
}

export function SheetCredits({
  credits,
  className,
  edit,
}: {
  credits: SheetCreditLines
  className?: string
  edit?: CreditEdit
}): ReactNode {
  const { subtitle } = credits
  const all = useCreditLinePartsOf()(credits)
  const line = all.map(printedPart).join(' · ')
  const text = usePageText()
  const shift = useHeadShift(CREDITS_SHIFT)
  return (
    <div
      data-slot="sheet-credits"
      style={{ ...text, ...shift, paddingTop: CREDITS_GAP }}
      className={cn('flex flex-col gap-0.5', className)}
    >
      {subtitle ? (
        <p className="text-center font-(family-name:--page-text-font) text-lg leading-6 text-balance wrap-break-word">
          <Subtitle text={subtitle} edit={edit} />
        </p>
      ) : null}
      {line ? (
        <p className="text-center font-sans text-footnote/[normal] text-pretty wrap-break-word text-muted-foreground sm:text-subhead/[normal]">
          {edit
            ? all.map((part, index) => (
                <span key={part.field}>
                  {index > 0 ? ' · ' : null}
                  <Part part={part} edit={edit} />
                </span>
              ))
            : line}
        </p>
      ) : null}
    </div>
  )
}

export function PageCredits({
  credits,
  phone = false,
  edit,
}: {
  credits: SheetCreditLines
  phone?: boolean
  edit?: CreditEdit
}): ReactNode {
  const { words, music, arranger } = useCreditPartsOf()(credits)
  const { subtitle } = credits
  const text = usePageText()
  const shift = useHeadShift(CREDITS_SHIFT)
  return (
    <div data-slot="sheet-credits" style={{ ...text, ...shift }} className="flex flex-col">
      {subtitle ? (
        <p
          className="text-center font-(family-name:--page-text-font) text-lg leading-6 text-balance wrap-break-word"
          style={{ paddingTop: CREDITS_GAP }}
        >
          <Subtitle text={subtitle} edit={edit} />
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
            {words.map((part) => (
              <span key={part.field} className="block">
                <Part part={part} edit={edit} />
              </span>
            ))}
          </p>
          <p className="text-end wrap-break-word">
            {music.map((part) => (
              <span key={part.field} className="block">
                <Part part={part} edit={edit} />
              </span>
            ))}
            {arranger ? (
              <i className="block text-muted-foreground">
                <Part part={arranger} edit={edit} />
              </i>
            ) : null}
          </p>
        </div>
      ) : null}
    </div>
  )
}
