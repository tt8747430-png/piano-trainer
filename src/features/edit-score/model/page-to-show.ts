import { create } from 'zustand'

interface PageToShow {
  readonly asked: { readonly page: number } | null
  show(page: number): void
}

export const usePageToShow = create<PageToShow>()((set) => ({
  asked: null,
  show: (page) => set({ asked: { page } }),
}))
