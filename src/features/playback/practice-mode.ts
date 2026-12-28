export const PRACTICE_MODES = ['listen', 'wait', 'follow', 'rhythm'] as const
export type PracticeMode = (typeof PRACTICE_MODES)[number]

export const waitsForNotes = (mode: PracticeMode): boolean => mode === 'wait'

export const followsClock = (mode: PracticeMode): boolean => mode !== 'wait'

export const tapsRhythm = (mode: PracticeMode): boolean => mode === 'rhythm'

export const followsPlayer = (mode: PracticeMode): boolean => mode === 'follow'
