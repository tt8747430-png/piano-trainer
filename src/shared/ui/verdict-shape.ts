export type VerdictMark = 'right' | 'wrong' | 'missed' | 'early' | 'late'

export const VERDICT_SHAPE: Readonly<Record<VerdictMark, string>> = {
  right: '●',
  early: '◂',
  late: '▸',
  missed: '○',
  wrong: '×',
}

export const VERDICT_INK: Readonly<Record<VerdictMark, string>> = {
  right: 'var(--paint-full-grass)',
  wrong: 'var(--destructive)',
  early: 'var(--paint-full-yellow)',
  late: 'var(--paint-full-yellow)',
  missed: 'var(--muted-foreground)',
}
