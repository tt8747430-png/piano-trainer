export const PRACTICE_MODES = ['listen', 'wait'] as const
export type PracticeMode = (typeof PRACTICE_MODES)[number]

export const waitsForNotes = (mode: PracticeMode): boolean => mode === 'wait'
