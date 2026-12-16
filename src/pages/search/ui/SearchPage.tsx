import { useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect } from 'react'
import { OPEN_PLAINLY, useSearchPalette } from '@/shared/lib'

export function SearchPage() {
  const { q } = useSearch({ from: '/shell/search' })
  const palette = useSearchPalette()
  const navigate = useNavigate()
  useEffect(() => {
    palette.open(q)
    void navigate({ to: '/', replace: true, state: OPEN_PLAINLY })
  }, [palette, q, navigate])
  return null
}
