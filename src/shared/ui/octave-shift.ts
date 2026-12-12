import { createContext, useContext } from 'react'

export const OctaveShift = createContext(0)

export const useOctaveShift = (): number => useContext(OctaveShift)
