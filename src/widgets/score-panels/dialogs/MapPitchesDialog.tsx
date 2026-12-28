import { useNoteSpelling } from '@piano/ui/lib'
import { NotePicker } from '@piano/ui/music'
import { ArrowRight, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  spellNotes,
  type PitchMap,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import { note } from '@piano/music'
import { IconButton } from '@piano/ui'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@piano/ui/primitives/alert-dialog'
import { Button } from '@piano/ui/primitives/button'

const MOST = 12

const changes = ({ from, to }: PitchMap) =>
  from.letter !== to.letter || from.accidental !== to.accidental

export function MapPitchesDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation('editor')
  const spell = useNoteSpelling()
  const { actions } = useScoreEditorContext()
  const chosen = useEditorState((state) => spellNotes(state)[0]?.spelled ?? null)
  const [maps, setMaps] = useState<readonly PitchMap[]>(() => {
    const first = chosen ?? note('C')
    return [{ from: first, to: first }]
  })
  const set = (at: number, map: PitchMap) =>
    setMaps((all) => all.map((each, i) => (i === at ? map : each)))
  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('mapPitches.title')}</AlertDialogTitle>
        </AlertDialogHeader>
        <ul className="flex flex-col gap-2">
          {maps.map((map, at) => (
            <li key={at} className="flex items-center gap-2">
              <NotePicker
                look="bare"
                label={t('mapPitches.from', { n: at + 1 })}
                value={map.from}
                onChange={(from) => set(at, { ...map, from })}
              />
              <ArrowRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
              <NotePicker
                look="bare"
                label={t('mapPitches.to', { n: at + 1, from: spell(map.from) })}
                value={map.to}
                onChange={(to) => set(at, { ...map, to })}
              />
              {maps.length > 1 ? (
                <IconButton
                  label={t('mapPitches.remove', { from: spell(map.from) })}
                  icon={X}
                  className="ml-auto"
                  onClick={() => setMaps((all) => all.filter((_, i) => i !== at))}
                />
              ) : null}
            </li>
          ))}
        </ul>
        {maps.length < MOST ? (
          <Button
            variant="ghost"
            className="self-start"
            onClick={() => setMaps((all) => [...all, { from: note('C'), to: note('C') }])}
          >
            <Plus aria-hidden />
            {t('mapPitches.add')}
          </Button>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel>{t('mapPitches.cancel')}</AlertDialogCancel>
          <AlertDialogAction
            disabled={!maps.some(changes)}
            onClick={() => {
              actions.dispatch({ type: 'mapPitches', maps: maps.filter(changes) })
              onClose()
            }}
          >
            {t('mapPitches.apply')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
