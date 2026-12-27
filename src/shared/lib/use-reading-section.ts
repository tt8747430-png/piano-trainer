import { useEffect, useState } from 'react'

export function useReadingSection(
  ids: readonly string[],
  readingLine = '-30% 0px -60% 0px',
): string | null {
  const [reading, setReading] = useState<string | null>(null)
  const key = ids.join(' ')
  useEffect(() => {
    const across = new Set<string>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) across.add(entry.target.id)
          else across.delete(entry.target.id)
        }
        const first = key.split(' ').find((id) => across.has(id))
        if (first) setReading(first)
      },
      { rootMargin: readingLine },
    )
    for (const id of key.split(' ')) {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    }
    return () => observer.disconnect()
  }, [key, readingLine])
  return reading
}
