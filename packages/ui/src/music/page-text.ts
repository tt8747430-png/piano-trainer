import { type CSSProperties } from 'react'
import { pageTextOf, TEXT_PARTS, textFamily, textScale, type TextPart } from '@piano/music/notation'
import { useScoreLook } from './score/score-look'

export function usePageText(): CSSProperties {
  const text = pageTextOf(useScoreLook().text)
  return Object.fromEntries(
    TEXT_PARTS.flatMap((part) => [
      [`--${part}-font`, textFamily(text, part)],
      [`--${part}-scale`, textScale(text, part)],
    ]),
  )
}

export const useTextScale = (part: TextPart): number =>
  textScale(pageTextOf(useScoreLook().text), part)
