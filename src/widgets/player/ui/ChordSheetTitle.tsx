import { ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ActionMenu } from '@piano/ui'
import { cn } from '@piano/ui/lib'
import type { ChordSheetMenu } from './use-chord-sheet-menu'

export function ChordSheetTitle({
  name,
  state,
  draft,
  live,
  menu,
}: {
  name: string
  state: string
  draft: boolean
  live: boolean
  menu: ChordSheetMenu
}) {
  const { t } = useTranslation('practice')
  return (
    <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-2">
      <ActionMenu
        label={t('chordPlayer.sheets.menu')}
        button={
          <button
            type="button"
            aria-label={t('chordPlayer.sheets.open', { name, state })}
            className="-my-2 min-h-11 min-w-0 rounded-control py-2 text-left text-foreground"
          >
            <span className="line-clamp-2 large-text:line-clamp-3 text-2xl/7 font-semibold text-balance large-text:text-[7vw]/tight">
              <NameRun name={name} />
            </span>
          </button>
        }
        actions={[...menu.sheets, ...menu.draft]}
      />
      <span
        className={cn(
          'flex shrink-0 items-center gap-2 text-sm font-semibold',
          draft ? 'text-link' : 'text-muted-foreground',
        )}
      >
        {!draft && live ? (
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-success" />
        ) : null}
        {state}
      </span>
    </div>
  )
}

function NameRun({ name }: { name: string }) {
  const cut = name.lastIndexOf(' ') + 1
  return (
    <>
      {name.slice(0, cut)}
      <span className="whitespace-nowrap">
        {name.slice(cut)}
        <ChevronDown
          aria-hidden
          className="ml-1 inline-block size-4 align-[1px] text-muted-foreground"
        />
      </span>
    </>
  )
}
