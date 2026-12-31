import type { Tick } from '@piano/music'

export type SheetField =
  | { readonly kind: 'chord' }
  | { readonly kind: 'lyrics'; readonly verse: number }
  | { readonly kind: 'fingering' }
  | { readonly kind: 'text' }
  | { readonly kind: 'figures'; readonly until?: Tick }
  | { readonly kind: 'dynamic' }
  | { readonly kind: 'tempo' }
  | { readonly kind: 'key' }
  | { readonly kind: 'time' }
  | { readonly kind: 'section' }
  | { readonly kind: 'interval' }
  | { readonly kind: 'moveBy' }
  | { readonly kind: 'bars' }
  | { readonly kind: 'holds' }
  | { readonly kind: 'clef' }
  | { readonly kind: 'repeats' }
  | { readonly kind: 'ornaments' }
  | { readonly kind: 'techniques' }
  | { readonly kind: 'tuplet' }
  | { readonly kind: 'lineWords' }
