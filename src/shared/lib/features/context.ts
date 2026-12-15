import { createContext } from 'react'

export const Context = createContext<ReadonlySet<string>>(new Set())
