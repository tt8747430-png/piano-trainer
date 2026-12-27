import { createContext, use } from 'react'

type PickerLayout = 'grid' | 'palette'

export const PickerLayoutContext = createContext<PickerLayout>('grid')

export const usePickerLayout = (): PickerLayout => use(PickerLayoutContext)
