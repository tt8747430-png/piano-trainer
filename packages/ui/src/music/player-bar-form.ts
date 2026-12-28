import { createContext } from 'react'

export type PlayerBarForm = 'laptop' | 'phone'

export const PlayerBarFormContext = createContext<PlayerBarForm>('laptop')
