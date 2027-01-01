import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  houseStyleOf,
  usePieces,
  usePiecesStoreApi,
  type LayoutFormat,
  type NotationRules,
} from '@/entities/piece'
import {
  setNewLayout,
  useEditorActions,
  useEditorStore,
  useUndoableEdit,
} from '@/features/edit-score'
import { sameValue } from '@/shared/lib'
import { Button, Listbox, sayUndo, Sheet, useSheetDraft } from '@piano/ui'
import { useLayoutEdit } from './layout-edit'

function SongList({
  songs,
  onCopy,
}: {
  songs: readonly { readonly id: string; readonly title: string }[]
  onCopy: (id: string) => void
}) {
  const { t } = useTranslation('editor')
  const { close } = useSheetDraft()
  return (
    <Listbox<string>
      searched
      label={t('layout.copyFrom')}
      options={songs.map((song) => ({ value: song.id, label: song.title }))}
      value={null}
      onChange={(id) => {
        close()
        onCopy(id)
      }}
    />
  )
}

export function HouseStyle() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const store = useEditorStore()
  const undoable = useUndoableEdit()
  const pieces = usePiecesStoreApi()
  const songs = usePieces((state) => state.songs)
  const newLayout = usePieces((state) => state.newLayout)
  const { draft } = useLayoutEdit()
  const own = useMemo(() => houseStyleOf(draft), [draft])
  const isNewLayout =
    sameValue(own.format, newLayout?.format ?? {}) &&
    sameValue(own.notation, newLayout?.notation ?? {})
  const same = isNewLayout ? t('layout.sameAsNew') : undefined
  const styled = useMemo(
    () => songs.filter((song) => !sameValue(houseStyleOf(song), own)),
    [songs, own],
  )
  const keepForNew = () => {
    setNewLayout(pieces, own)
    sayUndo(t('layout.usedForNew'), () => setNewLayout(pieces, newLayout))
  }
  const take = (taken: LayoutFormat, notation: NotationRules, said: string) =>
    undoable(() => {
      const before = store.getState().draft
      actions.dispatch({ type: 'layout', layout: taken, of: 'score' })
      const joins = store.getState().draft !== before
      actions.dispatch({ type: 'notation', notation, joins })
    }, said)
  const reset = () =>
    take(newLayout?.format ?? {}, newLayout?.notation ?? {}, t('layout.resetDone'))
  const copyFrom = (id: string) => {
    const song = songs.find((each) => each.id === id)
    if (!song) return
    const style = houseStyleOf(song)
    take(style.format, style.notation, t('layout.copiedFrom', { title: song.title }))
  }
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button tone="quiet" className="flex-1" reason={same} onClick={keepForNew}>
          {t('layout.useForNew')}
        </Button>
        <Button tone="quiet" className="large-text:flex-1" reason={same} onClick={reset}>
          {t('layout.reset')}
        </Button>
      </div>
      {styled.length > 0 ? (
        <Sheet
          laptop="popover"
          width="w-(--anchor-width)"
          title={t('layout.copyFrom')}
          button={
            <Button tone="quiet" className="w-full">
              {t('layout.copyFrom')}
            </Button>
          }
        >
          <SongList songs={styled} onCopy={copyFrom} />
        </Sheet>
      ) : null}
    </>
  )
}
