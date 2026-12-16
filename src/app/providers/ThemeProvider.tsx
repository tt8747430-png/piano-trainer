import { type ReactNode, useLayoutEffect } from 'react'
import { resolveTheme, selectScoreView, selectTheme, useSettings } from '@/entities/settings'
import { BAR_COLORS, THEME_COLORS } from '@/shared/config'
import { elementsIn, useMediaQuery } from '@/shared/lib'

const DARK_SCHEME = '(prefers-color-scheme: dark)'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSettings(selectTheme)
  const prefersDark = useMediaQuery(DARK_SCHEME)
  const painted = resolveTheme(theme, prefersDark)
  const { noteColours, shapeNotes, voiceColours } = useSettings(selectScoreView)

  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-note-colours', noteColours)
  }, [noteColours])

  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-shape-notes', shapeNotes)
  }, [shapeNotes])

  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-voice-colours', voiceColours)
  }, [voiceColours])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = painted
    const paint = () => {
      const colour = root.dataset.statusBar === 'card' ? BAR_COLORS[painted] : THEME_COLORS[painted]
      for (const meta of elementsIn(document, 'meta[name="theme-color"]', HTMLMetaElement)) {
        meta.content = colour
      }
    }
    paint()
    const watch = new MutationObserver(paint)
    watch.observe(root, { attributeFilter: ['data-status-bar'] })
    return () => watch.disconnect()
  }, [painted])

  return children
}
