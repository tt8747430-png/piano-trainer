import { useSearch } from '@tanstack/react-router'
import { useSetSearch } from '@/shared/lib'
import { MadeByYouLibrary, type MadeByYouView } from '@/widgets/collection'

export function YoursPage() {
  const view = useSearch({ from: '/shell/your-lessons' })
  const show = useSetSearch<MadeByYouView>()
  return <MadeByYouLibrary view={view} onView={show} />
}
