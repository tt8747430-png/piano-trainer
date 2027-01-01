import { createContext, use, useEffect } from 'react'

const LEFT_UNSAVED = new Set(['escape-key', 'close-press'])

type Field = HTMLInputElement | HTMLTextAreaElement | null

interface SheetDrafts {
  readonly field: (node: Field) => void
  readonly keepWith: (keep: () => void) => () => void
  readonly focused: () => HTMLElement | true
  readonly leave: (reason: string) => void
}

export function createSheetDrafts(): SheetDrafts {
  let keep: (() => void) | null = null
  let first: Field = null
  return {
    field: (node) => {
      first = node
    },
    focused: () => first ?? true,
    keepWith: (next) => {
      keep = next
      return () => {
        if (keep === next) keep = null
      }
    },
    leave: (reason) => {
      if (!LEFT_UNSAVED.has(reason)) keep?.()
      keep = null
    },
  }
}

interface SheetDraft {
  readonly close: () => void
  readonly field: (node: Field) => void
}

export const SheetDraftContext = createContext<
  SheetDraft & Pick<SheetDrafts, 'keepWith' | 'leave'>
>({
  close: () => undefined,
  field: () => undefined,
  keepWith: () => () => undefined,
  leave: () => undefined,
})

export function useSheetDraft(keep?: () => void): SheetDraft {
  const { keepWith, close, field } = use(SheetDraftContext)
  useEffect(() => (keep ? keepWith(keep) : undefined))
  return { close, field }
}
