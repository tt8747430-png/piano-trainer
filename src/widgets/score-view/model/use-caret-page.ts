import { useEffect, useState } from 'react'
import { SLOT_HOOK } from '@piano/ui/lib'

const PAGE = SLOT_HOOK.is('sheet-page')
const PRINTED = SLOT_HOOK.is('song-print')

export interface CaretPage {
  readonly page: number
  readonly pages: number
}

function caretPage(): CaretPage | null {
  const pages = [...document.querySelectorAll(PAGE)].filter((page) => !page.closest(PRINTED))
  const at = document.querySelector(SLOT_HOOK.is('caret'))?.closest(PAGE)
  const index = at ? pages.indexOf(at) : -1
  return pages.length > 1 && index >= 0 ? { page: index + 1, pages: pages.length } : null
}

export function useCaretPage(): CaretPage | null {
  const [page, setPage] = useState<CaretPage | null>(null)
  useEffect(() => {
    let frame = 0
    const read = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() =>
        setPage((was) => {
          const next = caretPage()
          return was?.page === next?.page && was?.pages === next?.pages ? was : next
        }),
      )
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
