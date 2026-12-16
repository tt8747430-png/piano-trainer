import { isRecord } from '@/shared/lib'

export const errorReportsAdded = (saved: unknown): unknown =>
  isRecord(saved) ? { ...saved, errorReports: true } : saved

export const SETTINGS_STEPS = {
  77: errorReportsAdded,
} as const
