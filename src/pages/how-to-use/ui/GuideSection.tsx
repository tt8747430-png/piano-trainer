import { ChevronDown } from 'lucide-react'
import { useId } from 'react'
import type { DocumentSection } from '@/entities/document'
import { localText, useLocale } from '@/shared/i18n'
import { cn } from '@/shared/lib'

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
  const body = useId()
  return (
    <section className="card overflow-hidden">
      <h2 className="font-sans text-lg/6 font-semibold">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={body}
          onClick={onToggle}
          className="flex min-h-14 w-full items-center gap-2.5 px-4 py-2 text-start transition-colors hover:bg-foreground/[0.04] focus-visible:-outline-offset-3"
        >
          <span className="min-w-0 flex-1 text-balance large-text:text-wrap large-text:hyphens-long-words large-text:wrap-break-word">
            {localText(section.heading, locale)}
          </span>
          <ChevronDown
            aria-hidden
            className={cn(
              'size-5 shrink-0 text-muted-foreground transition-transform duration-quick motion-reduce:transition-none',
              open && 'rotate-180',
            )}
          />
        </button>
      </h2>
      {open ? (
        <div id={body} className="flex flex-col gap-2 px-4 pb-4">
          {(section.steps ?? []).map((step, i) => (
            <p key={i} className="max-w-[65ch] text-base/normal text-pretty">
              {localText(step, locale)}
            </p>
          ))}
        </div>
      ) : null}
    </section>
  )
}
