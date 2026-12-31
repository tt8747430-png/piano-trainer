import { useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect } from 'react'
import { OPEN_PLAINLY, useSearchPalette } from '@/shared/lib'

export function SearchPage() {
  const { q } = useSearch({ from: '/shell/search' })
  const palette = useSearchPalette()
  const navigate = useNavigate()
  useEffect(() => {
    void navigate({ to: '/', replace: true, state: OPEN_PLAINLY }).then(() => palette.open(q))
  }, [palette, q, navigate])
  return null
}
