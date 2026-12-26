import { CREDITS_REF } from '@/shared/lib/notation'
import { Fragment, type ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { usePageText } from './page-text'
import { CREDITS_GAP, PAGE_HEAD_GAP, PHONE_HEAD_GAP, type SheetCreditLines } from './sheet-credits'
import { InlineText } from './InlineText'
import { useHeadMove } from './use-head-move'
import {
  printedPart,
  useCreditLinePartsOf,
  useCreditPartsOf,
  type CreditField,
  type CreditPart,
} from './use-credit-line'

export type CreditEdit = (field: CreditField | 'subtitle' | 'movement', text: string) => void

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

function SheetSubtitles({ credits, edit }: { credits: SheetCreditLines; edit?: CreditEdit }) {
  const lines = (['subtitle', 'movement'] as const).flatMap((field) => {
    const text = credits[field]
    return text ? [{ field, text }] : []
  })
  if (lines.length === 0) return null
  return (
    <div className="text-center font-(family-name:--credits-font) text-lg leading-6 text-balance wrap-break-word">
      {lines.map(({ field, text }) => (
        <p key={field} data-slot={`sheet-${field}`}>
          {edit ? (
            <InlineText value={text} label={text} onCommit={(typed) => edit(field, typed)} />
          ) : (
            text
          )}
        </p>
      ))}
    </div>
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
  const all = useCreditLinePartsOf()(credits)
  const text = usePageText()
  const shift = useHeadMove(CREDITS_REF)
  return (
    <div
      data-slot="sheet-credits"
      style={{ ...text, ...shift, paddingTop: CREDITS_GAP }}
      className={cn('flex flex-col gap-0.5', className)}
    >
      <SheetSubtitles credits={credits} edit={edit} />
      {all.length > 0 ? (
        <p className="text-center font-sans text-footnote/[normal] text-balance wrap-break-word text-muted-foreground sm:text-subhead/[normal]">
          {all.map((part, index) => (
            <Fragment key={part.field}>
              <span className="inline-block max-w-full">
                <Part part={part} edit={edit} />
                {index < all.length - 1 ? '\u00a0·' : null}
              </span>{' '}
            </Fragment>
          ))}
        </p>
      ) : null}
    </div>
  )
}

function EmptyCredit({
  field,
  label,
  edit,
}: {
  field: 'lyricist' | 'composer'
  label: string
  edit: CreditEdit
}) {
  return (
    <InlineText
      value=""
      label={label}
      placeholder={label}
      onCommit={(text) => edit(field, text)}
      className="inline-block min-w-11"
    />
  )
}

export function PageCredits({
  credits,
  phone = false,
  edit,
  empty,
}: {
  credits: SheetCreditLines
  phone?: boolean
  edit?: CreditEdit
  empty?: { readonly lyricist: string; readonly composer: string } | undefined
}): ReactNode {
  const { words, music, arranger } = useCreditPartsOf()(credits)
  const text = usePageText()
  const shift = useHeadMove(CREDITS_REF)
  const printed = words.length + music.length > 0 || arranger !== null
  return (
    <div data-slot="sheet-credits" style={{ ...text, ...shift }} className="relative flex flex-col">
      <div style={{ paddingTop: CREDITS_GAP }} className="empty:hidden">
        <SheetSubtitles credits={credits} edit={edit} />
      </div>
      {printed || (edit && empty) ? (
        <div
          className={cn(
            'flex justify-between font-(family-name:--credits-font) text-foreground',
            !printed && 'absolute inset-x-0 top-full',
            phone
              ? 'gap-4 text-[calc(0.75rem*var(--credits-scale))]/[1.33]'
              : 'gap-6 text-[calc(0.8125rem*var(--credits-scale))]/[1.385]',
          )}
          style={{ paddingTop: phone ? PHONE_HEAD_GAP : PAGE_HEAD_GAP }}
        >
          <p className="text-start text-balance wrap-break-word">
            {edit && empty && !credits.lyricist ? (
              <EmptyCredit field="lyricist" label={empty.lyricist} edit={edit} />
            ) : null}
            {words.map((part) => (
              <span key={part.field} className="block">
                <Part part={part} edit={edit} />
              </span>
            ))}
          </p>
          <p className="text-end text-balance wrap-break-word">
            {edit && empty && !credits.composer ? (
              <EmptyCredit field="composer" label={empty.composer} edit={edit} />
            ) : null}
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
