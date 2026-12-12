import { createContext, use, useContext, type CSSProperties } from 'react'
import {
  TEXT_PARTS,
  TEXT_STYLE,
  textFamily,
  textScale,
  type TextPart,
  type TextStyle,
} from '@/shared/lib'

export const PageTextStyle = createContext<TextStyle>(TEXT_STYLE)

export function usePageText(): CSSProperties {
  const style = useContext(PageTextStyle)
  return Object.fromEntries(
    TEXT_PARTS.flatMap((part) => [
      [`--${part}-font`, textFamily(style, part)],
      [`--${part}-scale`, textScale(style, part)],
    ]),
  )
}

export const useTextScale = (part: TextPart): number => textScale(use(PageTextStyle), part)
