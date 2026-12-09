import { createContext, useContext, type CSSProperties } from 'react'
import {
  creditScale,
  TEXT_STYLE,
  textFamily,
  titleScale,
  wordScale,
  type TextStyle,
} from '@/shared/lib'

export const PageTextStyle = createContext<TextStyle>(TEXT_STYLE)

export function usePageText(): CSSProperties {
  const style = useContext(PageTextStyle)
  return {
    '--page-text-font': textFamily(style),
    '--title-scale': titleScale(style),
    '--credit-scale': creditScale(style),
    '--word-scale': wordScale(style),
  }
}
