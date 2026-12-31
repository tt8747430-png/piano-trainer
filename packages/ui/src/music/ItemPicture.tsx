import type { ReactNode } from 'react'
import { AudioWaveform, Heart, type LucideIcon } from 'lucide-react'
import { chordRole, type Numeral } from '@piano/music'
import { Avatar } from '../Avatar'
import { cn } from '../lib/cn'
import { IconTile, type TilePicture } from '../IconTile'
import { PAINT, painted, type Paint } from '../paint'
import { PictureTile, type PictureSize } from '../PictureTile'
import { ChordSymbol } from './ChordSymbol'
import { FittedSign } from './FittedSign'
import { OpeningNotes } from './OpeningNotes'
import type { Opening } from './opening-pictures'
import { PagesDrawing } from './item-picture-drawings'
import { ROLE_PAINT } from './role-paint'

export type ItemPictureOf =
  | {
      readonly kind: 'icon'
      readonly icon: LucideIcon
      readonly picture?: TilePicture
      readonly paint: Paint
      readonly pale?: boolean
    }
  | { readonly kind: 'word'; readonly text: string; readonly paint: Paint }
  | { readonly kind: 'sign'; readonly sign: string; readonly paint: Paint }
  | { readonly kind: 'functions'; readonly chords: readonly Numeral[]; readonly minor: boolean }
  | { readonly kind: 'opening'; readonly opening: Opening | null; readonly paint: Paint }
  | {
      readonly kind: 'chords'
      readonly bars: readonly (readonly string[])[] | null
      readonly paint: Paint
    }
  | {
      readonly kind: 'pages'
      readonly paint: Paint
      readonly openings?: readonly Opening[]
      readonly owner?: string | undefined
    }
  | { readonly kind: 'drawn'; readonly node: ReactNode }
  | { readonly kind: 'favourites' }

export type ItemPictureSize = PictureSize

const MOSAIC = 4
const FUNCTIONS_A_ROW = 4
const MOST_FUNCTION_ROWS = 3

type Drawn = Exclude<ItemPictureOf, { readonly kind: 'icon' }>

function fillOf(picture: Drawn): string | undefined {
  switch (picture.kind) {
    case 'drawn':
      return undefined
    case 'favourites':
      return 'bg-destructive text-destructive-foreground'
    case 'functions':
      return 'bg-card ring-1 ring-border'
    default:
      return painted(picture.paint)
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

function Openings({ openings }: { openings: readonly Opening[] }) {
  const mosaic = openings.length >= MOSAIC
  return (
    <span className={cn('grid size-[82%] gap-[5%]', mosaic && 'grid-cols-2 grid-rows-2')}>
      {openings.slice(0, mosaic ? MOSAIC : 1).map((opening, index) => (
        <span
          key={index}
          className="min-h-0 overflow-hidden rounded-inner bg-paper text-ink picture-edge"
        >
          <OpeningNotes opening={opening} shows="notes" />
        </span>
      ))}
    </span>
  )
}

function Drawing({ picture, wide }: { picture: Drawn; wide: boolean }) {
  switch (picture.kind) {
    case 'word':
      return picture.text
    case 'sign':
      return <FittedSign sign={picture.sign} />
    case 'functions':
      return <FunctionBars chords={picture.chords} minor={picture.minor} />
    case 'opening':
      return <OpeningNotes opening={picture.opening} shows={wide ? 'bars' : 'notes'} />
    case 'chords': {
      const first = picture.bars?.[0]?.[0]
      if (!picture.bars || !first)
        return <AudioWaveform className={wide ? 'size-8' : 'size-[55%]'} />
      return wide ? <ChordBars bars={picture.bars} /> : <ChordSymbol symbol={first} />
    }
    case 'pages':
      return (
        <>
          {picture.openings?.length ? <Openings openings={picture.openings} /> : <PagesDrawing />}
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
  className?: string | undefined
}) {
  return picture.kind === 'icon' ? (
    <IconTile
      icon={picture.icon}
      picture={picture.picture}
      paint={picture.paint}
      pale={picture.pale}
      size={size}
      className={className}
    />
  ) : (
    <PictureTile
      size={size}
      className={cn(picture.kind !== 'pages' && 'overflow-hidden', fillOf(picture), className)}
    >
      <Drawing picture={picture} wide={size === 'wide'} />
    </PictureTile>
  )
}
