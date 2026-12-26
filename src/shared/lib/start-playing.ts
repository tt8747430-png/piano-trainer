export const START_PLAYING = { starts: true } as const

declare module '@tanstack/history' {
  interface HistoryState {
    starts?: true
  }
}
