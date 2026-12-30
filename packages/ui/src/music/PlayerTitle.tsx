import { ChevronDown } from 'lucide-react'
import { ActionMenu, type MenuItem } from '../ActionMenu'
import { unbroken } from '../lib/unbroken'

export function PlayerTitle({
  title,
  detail,
  label,
  menu,
}: {
  title: string
  detail?: string | undefined
  label?: string
  menu?: { readonly label: string; readonly actions: readonly MenuItem[] } | undefined
}) {
  const words = (
    <span className="flex min-w-0 flex-col">
      <span className="line-clamp-2 text-lg/5 font-semibold @max-6xl/bar:text-base/5">
        {unbroken(title)}
      </span>
      {detail ? (
        <span className="text-sm/4 whitespace-nowrap text-inverse-muted">{detail}</span>
      ) : null}
    </span>
  )
  if (!menu) return <div className="flex max-w-fit min-w-0 flex-1 items-center">{words}</div>
  return (
    <ActionMenu
      label={menu.label}
      button={
        <button
          type="button"
          aria-label={label}
          className="flex min-h-12 max-w-80 min-w-30 shrink cursor-pointer items-center gap-2 rounded-control py-0.5 pr-2 pl-3 text-left text-inverse-foreground reacts focus-visible:-outline-offset-3"
        >
          {words}
          <ChevronDown aria-hidden className="size-4 shrink-0 text-inverse-muted" strokeWidth={2} />
        </button>
      }
      actions={menu.actions}
    />
  )
}
