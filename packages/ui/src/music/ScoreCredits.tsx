import { CREDITS_REF } from '@piano/music/notation'
import { Fragment } from 'react'
import { cn } from '../lib/cn'
import { usePageText } from './page-text'
import { CREDITS_GAP, PAGE_HEAD_GAP, PHONE_HEAD_GAP, type ScoreCreditLines } from './score-credits'
import type { CreditEdit, TitlePlace } from './ScoreTitle'
import { InlineText } from './InlineText'
import { useHeadMove } from './use-head-move'
import {
  printedPart,
  useCreditLinePartsOf,
  useCreditPartsOf,
  type CreditPart,
} from './use-credit-line'

function Part({ part, edit }: { part: CreditPart; edit?: CreditEdit | undefined }) {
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

function CreditsInOneLine({
  credits,
  edit,
}: {
  credits: ScoreCreditLines
  edit?: CreditEdit | undefined
}) {
  const all = useCreditLinePartsOf()(credits)
  const text = usePageText()
  const shift = useHeadMove(CREDITS_REF)
  if (all.length === 0) return null
  return (
    <div
      data-slot="score-credits"
      style={{ ...text, ...shift, paddingTop: CREDITS_GAP }}
      className="flex flex-col gap-1"
    >
      <p className="text-center font-sans text-sm/[normal] text-balance wrap-break-word text-muted-foreground sm:text-sm/[normal]">
        {all.map((part, index) => (
          <Fragment key={part.field}>
            <span className="inline-block max-w-full">
              <Part part={part} edit={edit} />
              {index < all.length - 1 ? '\u00a0·' : null}
            </span>{' '}
          </Fragment>
        ))}
      </p>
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

interface EmptyCredits {
  readonly lyricist: string
  readonly composer: string
}

function CreditsOnBothSides({
  credits,
  phone,
  edit,
  empty,
}: {
  credits: ScoreCreditLines
  phone: boolean
  edit?: CreditEdit | undefined
  empty?: EmptyCredits | undefined
}) {
  const { words, music, arranger } = useCreditPartsOf()(credits)
  const text = usePageText()
  const shift = useHeadMove(CREDITS_REF)
  const printed = words.length + music.length > 0 || arranger !== null
  if (!printed && !(edit && empty)) return null
  return (
    <div data-slot="score-credits" style={{ ...text, ...shift }} className="relative flex flex-col">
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
    </div>
  )
}

function EndText({ text }: { text: string }) {
  const style = usePageText()
  return (
    <p
      data-slot="score-end-text"
      style={style}
      className="font-(family-name:--credits-font) text-base/[22px] wrap-break-word whitespace-pre-line text-pretty"
    >
      {text}
    </p>
  )
}

type ScoreCreditsProps =
  | {
      place: TitlePlace
      credits: ScoreCreditLines | undefined
      edit?: CreditEdit | undefined
      empty?: EmptyCredits
    }
  | { place: 'end'; text: string }

export function ScoreCredits(props: ScoreCreditsProps) {
  if (props.place === 'end') return <EndText text={props.text} />
  const { credits, place, edit, empty } = props
  if (place === 'lines') return <CreditsInOneLine credits={credits ?? {}} edit={edit} />
  return (
    <CreditsOnBothSides
      credits={credits ?? {}}
      phone={place === 'phone'}
      edit={edit}
      empty={empty}
    />
  )
}
