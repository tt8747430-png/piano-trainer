import { AudioWaveform, Heart, Music, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { chordRole, type Numeral } from '@piano/music'
import { Avatar } from '../Avatar'
import { cn } from '../lib/cn'
import { PAINT, type Paint } from '../paint'
import { ChordSymbol } from './ChordSymbol'
import { OpeningNotes, type Opening } from './OpeningNotes'
import { NotesDrawing, PagesDrawing } from './item-picture-drawings'
import { ROLE_PAINT } from './role-paint'

export type ItemPictureOf =
  | { readonly kind: 'icon'; readonly icon: LucideIcon; readonly paint: Paint }
  | { readonly kind: 'word'; readonly text: string; readonly paint: Paint }
  | { readonly kind: 'pages'; readonly paint: Paint }
  | { readonly kind: 'functions'; readonly chords: readonly Numeral[]; readonly minor: boolean }
  | { readonly kind: 'notes'; readonly steps: readonly number[] }
  | { readonly kind: 'opening'; readonly opening: Opening; readonly paint: Paint }
  | {
      readonly kind: 'chords'
      readonly bars: readonly (readonly string[])[] | null
      readonly paint: Paint
    }
  | {
      readonly kind: 'playlist'
      readonly paint: Paint
      readonly openings: readonly (readonly number[])[]
      readonly owner?: string | undefined
    }
  | { readonly kind: 'favourites' }
  | { readonly kind: 'drawn'; readonly node: ReactNode }

const SIZE = {
  small: 'size-7.5 rounded-inner text-xs large-text:hidden',
  table: 'size-10 rounded-inner text-sm large-text:hidden',
  row: 'size-11 rounded-control text-sm large-text:hidden',
  card: 'size-14 rounded-control text-xl large-text:hidden',
  head: 'size-16 rounded-control text-xl',
  wide: 'aspect-[16/9] w-full rounded-control text-2xl',
  fill: '@container aspect-square w-full rounded-control',
} as const

export type ItemPictureSize = keyof typeof SIZE

const FILL_TEXT = 'text-[max(1rem,20cqi)]'
const MOSAIC = 4
const OPENING_SPACES = { wide: 17, tile: 9 } as const

function fillOf(picture: ItemPictureOf): string | undefined {
  switch (picture.kind) {
    case 'favourites':
      return 'bg-destructive-soft text-heart'
    case 'functions':
      return 'bg-card ring-1 ring-border'
    case 'notes':
    case 'drawn':
      return undefined
    case 'opening':
      return cn(PAINT[picture.paint].full, 'text-ink picture-edge')
    case 'word':
      return cn(PAINT[picture.paint].fill, 'text-foreground')
    default:
      return cn(PAINT[picture.paint].fill, PAINT[picture.paint].ink)
  }
}

function FunctionBars({ chords, minor }: { chords: readonly Numeral[]; minor: boolean }) {
  return (
    <span className="flex h-3/5 w-4/5 gap-1">
      {chords.map((numeral, i) => (
        <span
          key={i}
          className={cn(
            'min-w-0 flex-1 rounded-inner picture-edge',
            PAINT[ROLE_PAINT[chordRole(numeral, minor).role]].mark,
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

function Openings({ openings }: { openings: readonly (readonly number[])[] }) {
  const mosaic = openings.length >= MOSAIC
  return (
    <span className={cn('grid size-[82%] gap-[5%]', mosaic && 'grid-cols-2 grid-rows-2')}>
      {openings.slice(0, mosaic ? MOSAIC : 1).map((steps, index) => (
        <span key={index} className="min-h-0 rounded-inner">
          <NotesDrawing steps={steps} />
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
    case 'notes':
      return <NotesDrawing steps={picture.steps} />
    case 'opening':
      return (
        <OpeningNotes opening={picture.opening} spaces={OPENING_SPACES[wide ? 'wide' : 'tile']} />
      )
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
              <Avatar name={picture.owner} picture={null} size="feed" />
            </span>
          ) : null}
        </>
      )
    case 'favourites':
      return <Heart className="size-1/2 fill-current" />
    case 'drawn':
      return picture.node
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
