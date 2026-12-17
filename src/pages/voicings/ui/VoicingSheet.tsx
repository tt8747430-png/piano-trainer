import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  keptShape,
  selectVoicings,
  useVoicings,
  useVoicingsStoreApi,
  type SavedVoicing,
} from '@/entities/voicing-library'
import {
  saveNewVoicing,
  saveVoicingShape,
  shapeMarks,
  useVoicingWords,
} from '@/features/manage-voicings'
import { LiveKeyboard, useMidiKeyDown } from '@/features/playback'
import { toggled } from '@/shared/lib'
import {
  canKeep,
  lowestFirst,
  likelyRoot,
  midi,
  pitchClass,
  pitchClassOf,
  tonicSpelling,
  type Midi,
  type PitchClass,
} from '@/shared/lib/music'
import { confirm, Labelled, NewSheet, RootGrid, say } from '@/shared/ui'
import { NoteTiles } from './NoteTiles'

const RANGE = { from: midi(48), to: midi(72) }

export function VoicingSheet({
  open,
  editing,
  onClose,
}: {
  open: boolean
  editing: SavedVoicing | undefined
  onClose: () => void
}) {
  const { t } = useTranslation('practice')
  const store = useVoicingsStoreApi()
  const voicings = useVoicings(selectVoicings)
  const words = useVoicingWords()
  const [keys, setKeys] = useState<readonly Midi[]>(editing?.keys ?? [])
  const [chosenRoot, setRoot] = useState<PitchClass | null>(editing?.root ?? null)
  const [typed, setTyped] = useState<string | null>(editing?.name ?? null)
  const toggle = (key: Midi) => setKeys((now) => lowestFirst(toggled(now, key)))
  useMidiKeyDown((key) => {
    if (open) toggle(key)
  })
  const root = chosenRoot ?? (keys.length > 0 ? likelyRoot(keys) : pitchClass(0))
  const shape = { keys, root }
  const name = typed ?? (canKeep(keys) ? words.suggest(shape) : '')
  const save = () => {
    const made = { ...shape, name }
    if (editing) saveVoicingShape(store, editing.id, made)
    else saveNewVoicing(store, made)
    say(t('voicings.saved', { name: name.trim() }))
    onClose()
  }
  const create = () => {
    if (!canKeep(keys)) return
    const same = keptShape(voicings, shape, editing?.id)
    if (!same) return save()
    void confirm({
      title: t('voicings.same.title'),
      body: t('voicings.same.body', { name: same.name }),
      action: t('voicings.same.save'),
      destructive: false,
    }).then((yes) => {
      if (yes) save()
    })
  }
  return (
    <NewSheet
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
      title={editing ? t('voicings.edit') : t('voicings.new')}
      nameLabel={t('voicings.capture.name')}
      name={name}
      onName={setTyped}
      maxLength={60}
      createLabel={t('voicings.capture.save')}
      onCreate={create}
      lead={
        <>
          <div className="-mx-4 lg:-mx-5">
            <LiveKeyboard
              range={RANGE}
              height={120}
              marks={shapeMarks(shape)}
              selected={new Set(keys)}
              onKeyPress={toggle}
            />
          </div>
          <NoteTiles shape={shape} />
        </>
      }
    >
      <Labelled label={t('voicings.capture.root')}>
        <RootGrid
          label={t('voicings.capture.root')}
          value={tonicSpelling(root, false)}
          onChange={(next) => setRoot(pitchClassOf(next))}
        />
      </Labelled>
    </NewSheet>
  )
}
