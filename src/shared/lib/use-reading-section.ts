import { useEffect, useState } from 'react'
import { scrollerOf } from '@piano/ui/lib'

function lineNearTheEnd(line: number, scroller: Element): number | null {
  const scrollable = scroller.scrollHeight - scroller.clientHeight
  const top = scroller === document.documentElement ? 0 : scroller.getBoundingClientRect().top
  const below = top + scroller.clientHeight - line
  const slide = Math.min(below, scrollable)
  const left = scrollable - scroller.scrollTop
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
    const [first] = sections
    const scroller = (first && scrollerOf(first)) ?? document.documentElement
    const across = new Set<Element>()
    let line: number | null = null
    const settle = () => {
      if (line === null) return
      const sliding = lineNearTheEnd(line, scroller)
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
    document.addEventListener('scroll', settle, { passive: true, capture: true })
    return () => {
      observer.disconnect()
      document.removeEventListener('scroll', settle, { capture: true })
    }
  }, [key, readingLine])
  return reading
}
