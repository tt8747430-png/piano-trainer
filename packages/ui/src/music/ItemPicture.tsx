import type { ReactNode } from 'react'
import { AudioWaveform, Heart, Music, type LucideIcon } from 'lucide-react'
import { chordRole, type Numeral } from '@piano/music'
import type { Score } from '@piano/music/notation'
import { Avatar } from '../Avatar'
import { cn } from '../lib/cn'
import { PAINT, type Paint } from '../paint'
import { ChordSymbol } from './ChordSymbol'
import { OpeningNotes } from './OpeningNotes'
import { PagesDrawing } from './item-picture-drawings'
import { ROLE_PAINT } from './role-paint'

export type ItemPictureOf =
  | { readonly kind: 'icon'; readonly icon: LucideIcon; readonly paint: Paint }
  | { readonly kind: 'word'; readonly text: string; readonly paint: Paint }
  | { readonly kind: 'pages'; readonly paint: Paint }
  | { readonly kind: 'functions'; readonly chords: readonly Numeral[]; readonly minor: boolean }
  | { readonly kind: 'opening'; readonly opening: Score | null; readonly paint: Paint }
  | {
      readonly kind: 'chords'
      readonly bars: readonly (readonly string[])[] | null
      readonly paint: Paint
    }
  | {
      readonly kind: 'playlist'
      readonly paint: Paint
      readonly openings: readonly Score[]
      readonly owner?: string | undefined
    }
  | { readonly kind: 'drawn'; readonly node: ReactNode }
  | { readonly kind: 'favourites' }

const SIZE = {
  row: 'size-11 rounded-control text-sm large-text:hidden',
  card: 'size-14 rounded-control text-xl large-text:hidden',
  wide: 'aspect-[16/9] w-full rounded-control text-2xl',
  fill: '@container aspect-square w-full rounded-control',
} as const

export type ItemPictureSize = keyof typeof SIZE

const FILL_TEXT = 'text-[max(1rem,20cqi)]'
const MOSAIC = 4
const FUNCTIONS_A_ROW = 4
const MOST_FUNCTION_ROWS = 3

function fillOf(picture: ItemPictureOf): string | undefined {
  switch (picture.kind) {
    case 'drawn':
      return undefined
    case 'favourites':
      return 'bg-destructive text-destructive-foreground'
    case 'functions':
      return 'bg-card ring-1 ring-border'
    default:
      return cn(PAINT[picture.paint].full, PAINT[picture.paint].onFull, 'picture-edge')
  }
}

function FunctionBars({ chords, minor }: { chords: readonly Numeral[]; minor: boolean }) {
  const rows = Math.min(MOST_FUNCTION_ROWS, Math.ceil(chords.length / FUNCTIONS_A_ROW))
  return (
    <span className="grid size-4/5 auto-rows-fr grid-cols-4 gap-0.5">
      {chords.slice(0, rows * FUNCTIONS_A_ROW).map((numeral, i) => (
        <span
          key={i}
          className={cn(
            'min-w-0 rounded-[2px] picture-edge',
            PAINT[ROLE_PAINT[chordRole(numeral, minor).role]].full,
          )}
        />
      ))}
    </span>
  )
}

function ChordBars({ bars }: { bars: readonly (readonly string[])[] }) {
  return (
    <span className="flex max-w-full items-center gap-3 px-4">
      {bars.map((bar, index) => (
        <span key={index} className="flex items-center gap-3">
          {index > 0 ? <span className="h-7 w-px bg-current opacity-30" /> : null}
          <span className="flex gap-2">
            {bar.map((symbol, at) => (
              <ChordSymbol key={at} symbol={symbol} />
            ))}
          </span>
        </span>
      ))}
    </span>
  )
}

function Openings({ openings }: { openings: readonly Score[] }) {
  const mosaic = openings.length >= MOSAIC
  return (
    <span className={cn('grid size-[82%] gap-[5%]', mosaic && 'grid-cols-2 grid-rows-2')}>
      {openings.slice(0, mosaic ? MOSAIC : 1).map((opening, index) => (
        <span
          key={index}
          className="min-h-0 overflow-hidden rounded-inner bg-paper text-ink picture-edge"
        >
          <OpeningNotes score={opening} shows="notes" />
        </span>
      ))}
    </span>
  )
}

function Drawing({ picture, size }: { picture: ItemPictureOf; size: ItemPictureSize }) {
  const wide = size === 'wide'
  const iconSize = wide ? 'size-8' : size === 'fill' ? 'size-1/3' : 'size-[55%]'
  switch (picture.kind) {
    case 'icon':
      return <picture.icon className={iconSize} />
    case 'word':
      return <span className={cn(size === 'fill' && FILL_TEXT)}>{picture.text}</span>
    case 'pages':
      return <PagesDrawing />
    case 'functions':
      return <FunctionBars chords={picture.chords} minor={picture.minor} />
    case 'opening':
      return <OpeningNotes score={picture.opening} shows={wide ? 'bars' : 'notes'} />
    case 'chords': {
      const first = picture.bars?.[0]?.[0]
      if (!picture.bars || !first) return <AudioWaveform className={iconSize} />
      return wide ? (
        <ChordBars bars={picture.bars} />
      ) : (
        <ChordSymbol symbol={first} className={cn(size === 'fill' && FILL_TEXT)} />
      )
    }
    case 'playlist':
      return (
        <>
          {picture.openings.length > 0 ? (
            <Openings openings={picture.openings} />
          ) : (
            <Music className="size-1/2" />
          )}
          {picture.owner ? (
            <span className="absolute -right-1 -bottom-1 rounded-full ring-2 ring-card">
              <Avatar name={picture.owner} picture={null} size="small" />
            </span>
          ) : null}
        </>
      )
    case 'drawn':
      return picture.node
    case 'favourites':
      return <Heart className="size-1/2 fill-current" />
  }
}

export function ItemPicture({
  picture,
  size,
  className,
}: {
  picture: ItemPictureOf
  size: ItemPictureSize
  className?: string
}) {
  return (
    <span
      aria-hidden
      data-slot="item-picture"
      className={cn(
        'relative grid shrink-0 place-items-center leading-none font-semibold whitespace-nowrap',
        picture.kind !== 'playlist' && 'overflow-hidden',
        SIZE[size],
        fillOf(picture),
        className,
      )}
    >
      <Drawing picture={picture} size={size} />
    </span>
  )
}
