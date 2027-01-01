import { useSyncExternalStore } from 'react'
import { onSaveArrived, savesArrived } from './other-tabs'

export const useSavesArrived = (): number => useSyncExternalStore(onSaveArrived, savesArrived)
