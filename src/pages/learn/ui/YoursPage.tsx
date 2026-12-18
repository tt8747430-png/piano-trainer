import { useSearch } from '@tanstack/react-router'
import { useSetSearch } from '@/shared/lib'
import { PersonalLibrary, type PersonalLibraryView } from '@/widgets/collection'

export function YoursPage() {
  const view = useSearch({ from: '/shell/your-lessons' })
  const show = useSetSearch<PersonalLibraryView>()
  return <PersonalLibrary view={view} onView={show} />
}
