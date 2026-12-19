import * as v from 'valibot'
import { isRecord } from '@/shared/lib'
import {
  PLAYBACK_MEASURES,
  PLAYBACK_RANGE,
  type PlaybackMeasure,
  type PlaybackOptions,
} from '@/shared/lib/arrangement'

const inRange = (value: unknown, measure: PlaybackMeasure): number | undefined => {
  const { min, max, step, standard } = PLAYBACK_RANGE[measure]
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined
  const kept = Math.min(max, Math.max(min, Math.round(value / step) * step))
  return kept === standard ? undefined : kept
}

export function savedPlayback(saved: unknown): PlaybackOptions | undefined {
  if (!isRecord(saved)) return undefined
  const kept: Partial<Record<PlaybackMeasure, number>> = {}
  for (const measure of PLAYBACK_MEASURES) {
    const value = inRange(saved[measure], measure)
    if (value !== undefined) kept[measure] = value
  }
  return Object.keys(kept).length > 0 ? kept : undefined
}

const within = (measure: PlaybackMeasure) =>
  v.optional(
    v.pipe(
      v.number(),
      v.minValue(PLAYBACK_RANGE[measure].min),
      v.maxValue(PLAYBACK_RANGE[measure].max),
    ),
  )

export const playbackOptionsSchema: v.GenericSchema<unknown, PlaybackOptions> = v.strictObject({
  dynamicRange: within('dynamicRange'),
  staccatoLength: within('staccatoLength'),
  staccatissimoLength: within('staccatissimoLength'),
  accentStress: within('accentStress'),
})
