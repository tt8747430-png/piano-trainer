import { useNoteSpelling } from '@piano/ui/lib'
import { MusicPicker } from '@piano/ui/music'
import { ArrowRight, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  spellNotesAcross,
  type PitchMap,
  useEditorState,
  useEditorActions,
  useWrittenPitch,
} from '@/features/edit-score'
import { note } from '@piano/music'
import { Dialog, Button } from '@piano/ui'

const MOST = 12

const changes = ({ from, to }: PitchMap) =>
  from.letter !== to.letter || from.accidental !== to.accidental

export function MapPitchesDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation(['editor', 'common'])
  const spell = useNoteSpelling()
  const actions = useEditorActions()
  const written = useWrittenPitch()
  const chosen = useEditorState((state) => spellNotesAcross(state)[0])
  const [maps, setMaps] = useState<readonly PitchMap[]>(() => {
    const first = chosen ? written.noteOf(chosen).spelled : note('C')
    return [{ from: first, to: first }]
  })
  const set = (at: number, map: PitchMap) =>
    setMaps((all) => all.map((each, i) => (i === at ? map : each)))
  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
      title={t('mapPitches.title')}
      submit={{
        label: t('mapPitches.apply'),
        reason: maps.some(changes) ? undefined : t('common:notYet.change'),
        onSubmit: () => {
          actions.dispatch({
            type: 'mapPitches',
            maps: maps.filter(changes).map(({ from, to }) => ({
              from: written.soundingNote(from),
              to: written.soundingNote(to),
            })),
          })
          onClose()
        },
      }}
    >
      <ul className="flex flex-col gap-2">
        {maps.map((map, at) => (
          <li key={at} className="flex items-center gap-2">
            <MusicPicker
              picks="note"
              look="bare"
              label={t('mapPitches.from', { n: at + 1 })}
              value={map.from}
              onChange={(from) => set(at, { ...map, from })}
            />
            <ArrowRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
            <MusicPicker
              picks="note"
              look="bare"
              label={t('mapPitches.to', { n: at + 1, from: spell(map.from) })}
              value={map.to}
              onChange={(to) => set(at, { ...map, to })}
            />
            {maps.length > 1 ? (
              <Button
                tone="ghost"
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
          tone="ghost"
          icon={Plus}
          className="self-start"
          onClick={() => setMaps((all) => [...all, { from: note('C'), to: note('C') }])}
        >
          {t('mapPitches.add')}
        </Button>
      ) : null}
    </Dialog>
  )
}
