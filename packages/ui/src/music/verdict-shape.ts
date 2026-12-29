export type VerdictMark = 'right' | 'wrong' | 'missed' | 'early' | 'late' | 'unsure' | 'unplayed'

export const VERDICT_SHAPE: Readonly<Record<VerdictMark, string>> = {
  right: '✓',
  early: '◂',
  late: '▸',
  unsure: '●',
  missed: '○',
  wrong: '×',
  unplayed: '–',
}

export const VERDICT_INK: Readonly<Record<VerdictMark, string>> = {
  right: 'var(--success)',
  wrong: 'var(--destructive)',
  early: 'var(--warning)',
  late: 'var(--warning)',
  unsure: 'var(--warning)',
  missed: 'var(--muted-foreground)',
  unplayed: 'var(--muted-foreground)',
}
