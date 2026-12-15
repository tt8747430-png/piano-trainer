import { createContext } from 'react'

import type { AppUpdate } from './app-update'

export const AppUpdateContext = createContext<AppUpdate | null>(null)
