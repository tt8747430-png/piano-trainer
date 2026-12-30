import { useEffect, useState } from 'react'

function lineNearTheEnd(line: number): number | null {
  const page = document.documentElement
  const scrollable = page.scrollHeight - page.clientHeight
  const below = page.clientHeight - line
  const slide = Math.min(below, scrollable)
  const left = scrollable - window.scrollY
  return slide > 0 && left < slide ? line + below * (1 - Math.max(left, 0) / slide) : null
}

export function useReadingSection(
  ids: readonly string[],
  readingLine = '-30% 0px -60% 0px',
): string | null {
  const [reading, setReading] = useState<string | null>(null)
  const key = ids.join(' ')
  useEffect(() => {
    const sections = key.split(' ').flatMap((id) => document.getElementById(id) ?? [])
    const across = new Set<Element>()
    let line: number | null = null
    const settle = () => {
      if (line === null) return
      const sliding = lineNearTheEnd(line)
      const section =
        sliding === null
          ? sections.find((each) => across.has(each))
          : sections.findLast((each) => each.getBoundingClientRect().top <= sliding)
      if (section) setReading(section.id)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          line = entry.rootBounds?.bottom ?? line
          if (entry.isIntersecting) across.add(entry.target)
          else across.delete(entry.target)
        }
        settle()
      },
      { rootMargin: readingLine },
    )
    for (const section of sections) observer.observe(section)
    window.addEventListener('scroll', settle, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', settle)
    }
  }, [key, readingLine])
  return reading
}
