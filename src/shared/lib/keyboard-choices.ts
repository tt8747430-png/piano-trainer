export const KEY_SIZES = ['piano', 'fit', 'large'] as const
export type KeySize = (typeof KEY_SIZES)[number]

export const SWIPES = ['scroll', 'glissando'] as const
export type Swipe = (typeof SWIPES)[number]

export const NAMED_KEYS = ['none', 'c', 'all'] as const
export type NamedKeys = (typeof NAMED_KEYS)[number]

export const CHORD_LABELS = ['names', 'degrees', 'intervals', 'fingers', 'none'] as const
export type ChordLabels = (typeof CHORD_LABELS)[number]

export const CHORD_RANGES = ['chord', 'two', 'four'] as const
export type ChordRange = (typeof CHORD_RANGES)[number]

export const SONG_RANGES = ['song', '61', '76', '88'] as const
export type SongRange = (typeof SONG_RANGES)[number]

export const CAMERA_ANGLES = ['seat', 'above'] as const
export type CameraAngle = (typeof CAMERA_ANGLES)[number]
