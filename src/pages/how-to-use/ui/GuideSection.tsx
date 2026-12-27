import { useLocale } from '@piano/ui/lib'
import type { DocumentSection } from '@/entities/document'
import { localText } from '@/shared/i18n'
import { FoldSection } from '@piano/ui'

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
    <FoldSection
      tag="h2"
      title={localText(section.heading, locale)}
      open={open}
      onOpen={onToggle}
      className="card overflow-hidden"
      headClassName="min-h-14 gap-2.5 px-4 py-2 text-lg/6"
      bodyClassName="gap-2 px-4 pb-4"
    >
      {(section.steps ?? []).map((step, i) => (
        <p key={i} className="max-w-[65ch] text-base/normal text-pretty">
          {localText(step, locale)}
        </p>
      ))}
    </FoldSection>
  )
}
