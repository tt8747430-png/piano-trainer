import { renamePattern } from '@/entities/pattern/@x/piece'
import { isRecord, unchangedSave } from '@/shared/lib'

export const CHORD_SHEETS_STORAGE_KEY = 'pt-chord-sheets'
export const CHORD_SHEETS_VERSION = 5

const PATTERN_STYLE = 'pattern:'

const withStyle = (entry: unknown): unknown =>
  isRecord(entry) && typeof entry['style'] === 'string' && entry['style'].startsWith(PATTERN_STYLE)
    ? {
        ...entry,
        style: `${PATTERN_STYLE}${renamePattern(entry['style'].slice(PATTERN_STYLE.length))}`,
      }
    : entry

function personalPatternStyles(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { scratch, sheets } = saved
  return {
    ...saved,
    ...(scratch === undefined ? {} : { scratch: withStyle(scratch) }),
    ...(Array.isArray(sheets) ? { sheets: sheets.map(withStyle) } : {}),
  }
}

export const CHORD_SHEETS_STEPS = {
  1: unchangedSave,
  2: unchangedSave,
  3: (saved: unknown): unknown => {
    if (!isRecord(saved)) return saved
    const { mine, ...rest } = saved
    return { ...rest, sheets: mine }
  },
  4: personalPatternStyles,
} as const
