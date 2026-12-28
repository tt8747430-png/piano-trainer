export type VerdictMark = 'right' | 'wrong' | 'missed' | 'early' | 'late'

export const VERDICT_SHAPE: Readonly<Record<VerdictMark, string>> = {
  right: '●',
  early: '◂',
  late: '▸',
  missed: '○',
  wrong: '×',
}

export const VERDICT_INK: Readonly<Record<VerdictMark, string>> = {
  right: 'var(--tint-green-solid)',
  wrong: 'var(--destructive)',
  early: 'var(--tint-yellow-solid)',
  late: 'var(--tint-yellow-solid)',
  missed: 'var(--muted-foreground)',
}
