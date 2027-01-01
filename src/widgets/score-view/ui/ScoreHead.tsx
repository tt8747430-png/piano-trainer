import { Fragment, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { AREA_HOOK } from '@piano/ui'
import { cn } from '@piano/ui/lib'
import {
  CREDITS_GAP,
  hasCredits,
  PAGE_HEAD_GAP,
  PHONE_HEAD_GAP,
  ScoreText,
  useCreditLinePartsOf,
  useCreditPartsOf,
  type CreditField,
  type CreditPart,
} from '@piano/ui/music'
import { CREDITS_REF, TITLE_REF } from '@piano/music/notation'
import type { SheetHeader } from '@/entities/piece'
import { useHeadMove } from '../model/use-head-move'

export type HeadPlace = 'page' | 'phone' | 'lines'

export type HeadField = 'title' | 'subtitle' | 'movement' | CreditField

export interface HeadEdit {
  readonly onCommit: (field: HeadField, text: string) => void
  readonly onGrab: (ref: string) => (event: PointerEvent<HTMLElement>) => void
  readonly titleLabel: string
  readonly titleMax: number
  readonly empty: { readonly lyricist: string; readonly composer: string }
}

interface Head {
  readonly place: HeadPlace
  readonly credits: SheetHeader | undefined
  readonly edit: HeadEdit | undefined
}

function Movable({
  at,
  edit,
  style,
  children,
}: {
  at: string | undefined
  edit: HeadEdit | undefined
  style?: CSSProperties
  children: ReactNode
}) {
  return (
    <div onPointerDown={at ? edit?.onGrab(at) : undefined} style={{ ...style, ...useHeadMove(at) }}>
      {children}
    </div>
  )
}

function Credit({ part, place, edit }: { part: CreditPart } & Omit<Head, 'credits'>) {
  const { field, names, before, after } = part
  return (
    <ScoreText
      look="credit"
      size={place}
      text={names}
      before={before}
      after={after}
      quiet={place !== 'lines' && field === 'arranger'}
      onCommit={edit && ((text) => edit.onCommit(field, text))}
    />
  )
}

function CreditsInLine({ credits, edit }: Omit<Head, 'place'>) {
  const parts = useCreditLinePartsOf()(credits)
  if (parts.length === 0) return null
  return (
    <Movable at={CREDITS_REF} edit={edit}>
      <div
        className="flex flex-col items-center text-center text-balance text-muted-foreground sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-1"
        style={{ paddingTop: CREDITS_GAP }}
      >
        {parts.map((part, index) => (
          <Fragment key={part.field}>
            {index > 0 ? (
              <span aria-hidden className="max-sm:hidden">
                ·
              </span>
            ) : null}
            <Credit part={part} place="lines" edit={edit} />
          </Fragment>
        ))}
      </div>
    </Movable>
  )
}

function CreditsAtSides({ credits, place, listed, edit }: Head & { readonly listed: boolean }) {
  const { words, music, arranger } = useCreditPartsOf()(credits)
  const printed = words.length + music.length > 0 || arranger !== null
  if (!printed && !edit) return null
  const missing = (field: 'lyricist' | 'composer') =>
    edit && !credits?.[field] ? (
      <ScoreText
        look="credit"
        size={place}
        text=""
        label={edit.empty[field]}
        placeholder={edit.empty[field]}
        onCommit={(text) => edit.onCommit(field, text)}
      />
    ) : null
  const shown = (part: CreditPart) => (
    <Credit key={part.field} part={part} place={place} edit={edit} />
  )
  return (
    <Movable at={CREDITS_REF} edit={edit} style={{ position: 'relative' }}>
      <div
        className={cn(
          'grid grid-cols-[auto_auto] justify-between',
          place === 'phone' ? 'gap-4' : 'gap-6',
          !printed && 'absolute inset-x-0',
          !printed && (listed ? 'bottom-0' : 'top-full'),
        )}
        style={{
          paddingTop: !printed && listed ? 0 : place === 'phone' ? PHONE_HEAD_GAP : PAGE_HEAD_GAP,
        }}
      >
        <div className="text-start">
          {missing('lyricist')}
          {words.map(shown)}
        </div>
        <div className="text-end">
          {missing('composer')}
          {music.map(shown)}
          {arranger ? shown(arranger) : null}
        </div>
      </div>
    </Movable>
  )
}

export function ScoreHead({
  title,
  movement = false,
  place,
  credits,
  listed = false,
  edit,
}: {
  title: string
  movement?: boolean
  place: HeadPlace
  credits?: SheetHeader | undefined
  listed?: boolean
  edit?: HeadEdit | undefined
}) {
  const lines = place === 'lines'
  if (!title && !edit && !hasCredits(credits)) return null
  return (
    <div {...AREA_HOOK.on('title')} className={cn('flex flex-col', lines && 'gap-1 pt-4 sm:pt-8')}>
      <Movable at={movement ? undefined : TITLE_REF} edit={edit}>
        <ScoreText
          look="title"
          size={movement ? 'phone' : place}
          movement={movement}
          required={!movement}
          text={title}
          onCommit={edit && ((text) => edit.onCommit('title', text))}
          {...(edit ? { label: edit.titleLabel, max: edit.titleMax } : {})}
        />
        {(['subtitle', 'movement'] as const).map((field) => {
          const text = credits?.[field]
          return text ? (
            <div
              key={field}
              style={{ paddingTop: field === 'subtitle' || !credits.subtitle ? CREDITS_GAP : 0 }}
            >
              <ScoreText
                look="subtitle"
                text={text}
                onCommit={edit && ((typed) => edit.onCommit(field, typed))}
              />
            </div>
          ) : null
        })}
      </Movable>
      {lines ? (
        <CreditsInLine credits={credits} edit={edit} />
      ) : (
        <CreditsAtSides credits={credits} place={place} listed={listed} edit={edit} />
      )}
    </div>
  )
}
