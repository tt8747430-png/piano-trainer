import { useEffect } from 'react'
import { toast } from './primitives/toast'

/**
 * A layer that opens over the screen (a bottom sheet, a laptop's popover or form, the Chord player's ☰): the
 * toast left from before goes as it opens, its word said and its Undo now about a screen behind the layer, so
 * it never lies over the layer's acts (a laptop's chord popover had Play from here under it). A toast the
 * layer's own act raises shows.
 */
export function useClearsToast(rising: boolean) {
  useEffect(() => {
    if (rising) toast.close()
  }, [rising])
}
