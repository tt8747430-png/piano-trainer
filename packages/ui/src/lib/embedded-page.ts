import { createContext, use } from 'react'

export const EmbeddedPage = createContext(false)

export const useEmbeddedPage = () => use(EmbeddedPage)
