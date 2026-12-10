import { create } from 'zustand'

export type CommentForm =
  | { readonly kind: 'create' }
  | { readonly kind: 'edit'; readonly id: string }
  | { readonly kind: 'reply'; readonly id: string }

export const useCommentForm = create<{
  readonly form: CommentForm | null
  readonly chosen: string | null
  readonly open: (form: CommentForm | null) => void
  readonly choose: (id: string | null) => void
}>()((set) => ({
  form: null,
  chosen: null,
  open: (form) => set({ form }),
  choose: (chosen) => set({ chosen }),
}))
