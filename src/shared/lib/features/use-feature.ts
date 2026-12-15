import { use } from 'react'
import { Context } from './context'

export const useFeature = (key: string): boolean => use(Context).has(key)
