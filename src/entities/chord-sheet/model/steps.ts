import { isRecord, unchangedSave } from '@/shared/lib'

export const CHORD_SHEETS_STEPS = {
  1: unchangedSave,
  2: unchangedSave,
  3: (saved: unknown): unknown => {
    if (!isRecord(saved)) return saved
    const { mine, ...rest } = saved
    return { ...rest, sheets: mine }
  },
} as const
