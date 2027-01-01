export const OPEN_THIS_MUSIC = { thisMusic: true } as const

declare module '@tanstack/history' {
  interface HistoryState {
    thisMusic?: true
  }
}
