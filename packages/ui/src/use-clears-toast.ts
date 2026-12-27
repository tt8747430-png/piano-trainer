import { useEffect } from 'react'
import { toast } from './primitives/toast'

export function useClearsToast(rising: boolean) {
  useEffect(() => {
    if (rising) toast.close()
  }, [rising])
}
