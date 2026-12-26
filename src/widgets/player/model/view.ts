import type { KeyParam } from '@/shared/lib/music'

export const CHORD_SHOWS = ['chords', 'sheet'] as const
export type ChordShow = (typeof CHORD_SHOWS)[number]

export const CHORD_PANELS = ['chords', 'styles', 'arranger', 'chart', 'none'] as const
export type ChordPanel = (typeof CHORD_PANELS)[number]

export interface ChordPlayerView {
  readonly sheet?: string | undefined
  readonly p?: string | undefined
  readonly key?: KeyParam | undefined
  readonly link?: string | undefined
  readonly panel?: Exclude<ChordPanel, 'chords'> | undefined
  readonly keys?: 'off' | undefined
  readonly show?: 'sheet' | undefined
}
