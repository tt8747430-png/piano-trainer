import { create } from 'zustand'
import type { EditorState } from './state'

type CaretPlace = Pick<EditorState, 'layer' | 'caret'>

interface PageToShow {
  readonly asked: { readonly page: number } | null
  readonly caretLeft: CaretPlace | null
  show(page: number, caret: CaretPlace): void
  caretAt(caret: CaretPlace | null): void
}

const sameCaretPlace = (a: CaretPlace | null, b: CaretPlace | null) =>
  a?.layer === b?.layer && a?.caret === b?.caret

export const usePageToShow = create<PageToShow>()((set) => ({
  asked: null,
  caretLeft: null,
  show: (page, { layer, caret }) => set({ asked: { page }, caretLeft: { layer, caret } }),
  caretAt: (caret) =>
    set(({ caretLeft }) => (sameCaretPlace(caretLeft, caret) ? {} : { caretLeft: null })),
}))
