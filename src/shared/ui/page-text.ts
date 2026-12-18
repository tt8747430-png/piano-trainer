import { createContext, use, useContext, type CSSProperties } from 'react'
import {
  pageTextOf,
  TEXT_PARTS,
  textFamily,
  textScale,
  type StyleLayers,
  type TextPart,
} from '@/shared/lib/notation'

export const PageStyles = createContext<StyleLayers>([])

export function usePageText(): CSSProperties {
  const text = pageTextOf(useContext(PageStyles))
  return Object.fromEntries(
    TEXT_PARTS.flatMap((part) => [
      [`--${part}-font`, textFamily(text, part)],
      [`--${part}-scale`, textScale(text, part)],
    ]),
  )
}

export const useTextScale = (part: TextPart): number => textScale(pageTextOf(use(PageStyles)), part)
