import { Collapsible } from '@base-ui/react/collapsible'
import { ChevronDown } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import type { Fold } from '@/shared/ui'

export const SIDEBAR_ROW =
  'choice flex h-10 w-full min-w-0 items-center gap-3 rounded-thumb px-3 text-subhead font-medium text-nav-foreground pointer-coarse:h-11 focus-visible:-outline-offset-3 aria-[current=page]:font-semibold aria-[current=page]:text-nav-current-foreground'

export function SidebarSection({
  title,
  fold,
  action,
  children,
}: {
  title: string
  fold: Fold
  action?: ReactNode
  children: ReactNode
}) {
  const id = useId()
  return (
    <Collapsible.Root
      open={fold.open}
      onOpenChange={(open) => {
        if (open !== fold.open) fold.toggle()
      }}
      render={<section aria-labelledby={id} />}
    >
      <div className="flex items-center">
        <h2 id={id} className="min-w-0 flex-1 font-sans text-footnote font-semibold">
          <Collapsible.Trigger className="group/fold choice flex h-10 w-full items-center gap-1.5 rounded-thumb px-3 text-start text-muted-foreground pointer-coarse:h-11 focus-visible:-outline-offset-3">
            <span className="min-w-0 truncate">{title}</span>
            <ChevronDown
              aria-hidden
              className="size-4 shrink-0 -rotate-90 group-data-panel-open/fold:rotate-0"
            />
          </Collapsible.Trigger>
        </h2>
        {action}
      </div>
      <Collapsible.Panel>
        <ul className="flex flex-col gap-0.5 pb-2">{children}</ul>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
