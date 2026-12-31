import { createContext, use, useEffect, type ReactNode } from 'react'

export const OfferKeyChooserContext = createContext<(chooser: ReactNode) => void>(() => {})

export function useKeyChooser(chooser: ReactNode): void {
  const offer = use(OfferKeyChooserContext)
  useEffect(() => {
    offer(chooser)
    return () => offer(null)
  }, [offer, chooser])
}
