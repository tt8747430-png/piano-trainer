import { Badge, Button, Listbox } from '@piano/ui'
import { X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Moment, SharedSong } from '@/entities/piece'
import { cn, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { useMomentSaid } from '../model/use-moment-said'
import { Dialog, DialogContent, DialogTitle } from '@piano/ui/primitives/dialog'
import { PlayableScore } from './PlayableScore'
import { PAGE_VIEW, useSongSheet } from './use-song-sheet'

function OldPage({ title, music, changed }: SharedSong & { changed: readonly number[] }) {
  const { sheet } = useSongSheet({ title, music })
  return <PlayableScore sheet={sheet} view={PAGE_VIEW} washed={changed} />
}

function useChanges(): (moment: Moment) => string[] {
  const { t } = useTranslation('player')
  const said = useMomentSaid()
  return (moment) => {
    if (moment.created) return [t('history.created')]
    if (moment.restored !== undefined)
      return [t('history.restored', { when: said(moment.restored, true) })]
    return [
      ...(moment.added > 0 ? [t('history.added', { count: moment.added })] : []),
      ...(moment.removed > 0 ? [t('history.removed', { count: moment.removed })] : []),
      ...(moment.added === 0 && moment.removed === 0 ? [t('history.changed')] : []),
    ]
  }
}

export function ChangeHistory({
  open,
  onOpenChange,
  title,
  moments,
  onRestore,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  moments: readonly Moment[]
  onRestore: (moment: Moment) => void
}) {
  const { t } = useTranslation(['player', 'common'])
  const laptop = useMediaQuery(LAPTOP)
  const said = useMomentSaid()
  const changes = useChanges()
  const [chosenAge, setChosenAge] = useState<number | null>(null)
  const place = chosenAge === null ? 0 : Math.max(0, moments.length - chosenAge)
  const chosen = moments[place]
  const page = useRef<HTMLDivElement>(null)
  const old = chosen !== undefined && place > 0
  const restore = old ? (
    <Button onClick={() => onRestore(chosen)}>{t('history.restore')}</Button>
  ) : null
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setChosenAge(null)
        onOpenChange(next)
      }}
    >
      <DialogContent
        ref={page}
        initialFocus={page}
        showCloseButton={false}
        aria-describedby={undefined}
        fillsScreen
        className="bg-background"
      >
        <header className="flex h-16 shrink-0 items-center gap-3 bg-card pr-4 pl-3 line-b">
          <Button
            tone="outline"
            icon={X}
            label={t('history.close')}
            title={t('common:shortcutTip', { label: t('history.close'), keys: 'Esc' })}
            onClick={() => onOpenChange(false)}
          >
            {laptop ? t('history.close') : null}
          </Button>
          <DialogTitle className="ml-1 truncate text-lg/tight font-semibold">
            {chosen ? said(chosen.at) : t('history.title')}
          </DialogTitle>
          <span className="flex-1" />
          {restore}
        </header>
        <div className="flex min-h-0 flex-1 max-lg:flex-col">
          {chosen?.music ? (
            <main className="min-h-0 min-w-0 flex-1 overflow-hidden bg-muted">
              <OldPage title={title} music={chosen.music} changed={chosen.bars} />
            </main>
          ) : null}
          <aside
            aria-label={t('history.title')}
            className={cn(
              'flex shrink-0 flex-col bg-card',
              laptop ? 'w-88 line-s' : 'max-h-2/5 pb-[env(safe-area-inset-bottom)] line-t',
            )}
          >
            <h2 className="part-title flex h-16 shrink-0 items-center px-4 line-b">
              {t('history.title')}
            </h2>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
              <Listbox
                label={t('history.moments')}
                value={moments.length - place}
                onChange={setChosenAge}
                options={moments.map((moment, at) => ({
                  value: moments.length - at,
                  label: said(moment.at),
                  face: (
                    <span className="flex min-w-0 flex-1 flex-col gap-2">
                      <span className="flex items-baseline gap-2">
                        <span className="flex-1 text-sm font-semibold">{said(moment.at)}</span>
                        {at === 0 ? (
                          <span className="text-sm text-muted-foreground">
                            {t('history.current')}
                          </span>
                        ) : null}
                      </span>
                      <span className="flex flex-wrap gap-1">
                        {changes(moment).map((change) => (
                          <Badge key={change}>{change}</Badge>
                        ))}
                      </span>
                    </span>
                  ),
                }))}
              />
            </div>
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  )
}
