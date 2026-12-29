import { useLocale, unbroken } from '@piano/ui/lib'
import type { DocumentSection } from '@/entities/document'
import { localText } from '@/shared/i18n'
import { Group } from '@piano/ui'

export function GuideSection({
  section,
  open,
  onToggle,
}: {
  section: DocumentSection
  open: boolean
  onToggle: () => void
}) {
  const locale = useLocale()
  return (
    <Group
      level="row"
      surface="bare"
      title={localText(section.heading, locale)}
      fold={{ open, toggle: onToggle }}
      className="card"
    >
      {(section.steps ?? []).map((step, i) => (
        <p key={i} className="max-w-[65ch] text-base/normal text-pretty">
          {unbroken(localText(step, locale))}
        </p>
      ))}
    </Group>
  )
}
