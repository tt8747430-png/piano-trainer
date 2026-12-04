export const OPEN_PLAINLY = { plain: true } as const

declare module '@tanstack/history' {
  interface HistoryState {
    plain?: true
  }
}
