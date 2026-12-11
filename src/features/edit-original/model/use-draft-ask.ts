import { useState } from 'react'

type DraftAsked = 'publish' | 'discard' | 'versions' | null

export function useDraftAsk() {
  const [asked, setAsked] = useState<DraftAsked>(null)
  const [busy, setBusy] = useState(false)
  return { asked, setAsked, busy, setBusy }
}

export type DraftAsk = ReturnType<typeof useDraftAsk>
