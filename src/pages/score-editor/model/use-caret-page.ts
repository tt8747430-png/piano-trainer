import { useEffect, useState } from 'react'

const PAGE = '[data-slot="sheet-page"]'

function caretPage(): number | null {
  const pages = [...document.querySelectorAll(PAGE)]
  const at = document.querySelector('[data-slot="caret"]')?.closest(PAGE)
  const index = at ? pages.indexOf(at) : -1
  return pages.length > 1 && index >= 0 ? index + 1 : null
}

export function useCaretPage(): number | null {
  const [page, setPage] = useState<number | null>(null)
  useEffect(() => {
    let frame = 0
    const read = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setPage(caretPage()))
    }
    const watch = new MutationObserver(read)
    watch.observe(document.body, { childList: true, subtree: true, attributeFilter: ['style'] })
    read()
    return () => {
      watch.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])
  return page
}
