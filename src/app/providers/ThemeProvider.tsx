import { type ReactNode, useLayoutEffect } from 'react'
import {
  resolveTheme,
  selectScoreView,
  selectSystemTextSize,
  selectTheme,
  useSettings,
} from '@/entities/settings'
import { THEME_ATTRIBUTE } from '@piano/tokens'
import { BAR_COLORS, THEME_COLORS } from '@/shared/config'
import { DARK_SCHEME, elementsIn, useMediaQuery } from '@piano/ui/lib'
import { STATUS_BAR_HOOK } from '@piano/ui'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSettings(selectTheme)
  const prefersDark = useMediaQuery(DARK_SCHEME)
  const painted = resolveTheme(theme, prefersDark)
  const { noteColours, shapeNotes, voiceColours } = useSettings(selectScoreView)

  const systemTextSize = useSettings(selectSystemTextSize)

  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-note-colours', noteColours)
  }, [noteColours])

  useLayoutEffect(() => {
    const scale = document.querySelector('meta[name="text-scale"]')
    if (systemTextSize && !scale) {
      const meta = document.createElement('meta')
      meta.name = 'text-scale'
      meta.content = 'scale'
      document.head.append(meta)
    }
    if (!systemTextSize) scale?.remove()
  }, [systemTextSize])

  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-shape-notes', shapeNotes)
  }, [shapeNotes])

  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-voice-colours', voiceColours)
  }, [voiceColours])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.setAttribute(THEME_ATTRIBUTE, painted)
    const paint = () => {
      const colour = root.matches(STATUS_BAR_HOOK.is('card'))
        ? BAR_COLORS[painted]
        : THEME_COLORS[painted]
      for (const meta of elementsIn(document, 'meta[name="theme-color"]', HTMLMetaElement)) {
        meta.content = colour
      }
    }
    paint()
    const watch = new MutationObserver(paint)
    watch.observe(root, { attributeFilter: [STATUS_BAR_HOOK.attribute] })
    return () => watch.disconnect()
  }, [painted])

  return children
}
