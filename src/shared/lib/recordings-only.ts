export const RECORDINGS_ONLY = { recordings: true } as const

declare module '@tanstack/history' {
  interface HistoryState {
    recordings?: true
  }
}
