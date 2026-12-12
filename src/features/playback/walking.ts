import type { PatternFit } from '@/entities/pattern'
import type { KeyWalk } from '@/shared/lib/music'

export const walkingFit = (fit: PatternFit, walk: KeyWalk | null): PatternFit =>
  walk ? { ...fit, key: false } : fit
