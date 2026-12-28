declare module '@tanstack/history' {
  interface HistoryState {
    title?: string
  }
}

export const titled = (title: string) => ({ title })
