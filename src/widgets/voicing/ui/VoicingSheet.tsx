import { MusicPicker } from '@piano/ui/music'
import { useId } from 'react'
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
import { Piano, useMidiStroke } from '@/features/playback'
import { createVisitState, toggled } from '@/shared/lib'
import {
  canKeep,
  lowestFirst,
  likelyRoot,
  midi,
  pitchClass,
  pitchClassOf,
  shapeRoot,
  type Midi,
  type PitchClass,
  type Shape,
} from '@piano/music'
import { confirm, say, Field, Dialog } from '@piano/ui'
import { NoteTiles } from './NoteTiles'
import { playedShape } from '../model/played-shape'

interface Draft {
  readonly keys: readonly Midi[]
  readonly root: PitchClass | null
  readonly name: string | null
  readonly saved: boolean
}

const BLANK: Draft = { keys: [], root: null, name: null, saved: false }

const useDraft = createVisitState<Draft>()

const RANGE = { from: midi(48), to: midi(72) }

export function VoicingSheet({
  open,
  editing,
  played,
  onClose,
}: {
  open: boolean
  editing?: SavedVoicing | undefined
  played?: Shape
  onClose: () => void
}) {
  const { t } = useTranslation('practice')
  const store = useVoicingsStoreApi()
  const voicings = useVoicings(selectVoicings)
  const words = useVoicingWords()
  const opening = useId()
  const [draft, setDraft] = useDraft(
    editing || played ? opening : 'new',
    editing
      ? { ...BLANK, keys: editing.keys, root: editing.root, name: editing.name }
      : { ...BLANK, ...played },
  )
  if (open && draft.saved) setDraft(BLANK)
  const { keys, root: chosenRoot, name: typed } = draft
  const change = (next: Partial<Draft>) => setDraft((now) => ({ ...now, ...next }))
  const toggle = (key: Midi) =>
    setDraft((now) => ({ ...now, keys: lowestFirst(toggled(now.keys, key)) }))
  useMidiStroke((_, held) => {
    if (open) setDraft((now) => ({ ...now, keys: playedShape(now.keys, held) }))
  })
  const root = chosenRoot ?? (keys.length > 0 ? likelyRoot(keys) : pitchClass(0))
  const shape = { keys, root }
  const name = typed ?? (canKeep(keys) ? words.suggest(shape) : '')
  const missing = !canKeep(keys)
    ? t('voicings.capture.keysFirst')
    : name.trim() === ''
      ? t('voicings.capture.nameFirst')
      : undefined
  const save = () => {
    const made = { ...shape, name }
    if (editing) saveVoicingShape(store, editing.id, made)
    else saveNewVoicing(store, made)
    say(t('voicings.saved', { name: name.trim() }))
    change({ saved: true })
    onClose()
  }
  const create = () => {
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
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
      title={editing ? t('voicings.edit') : t('voicings.new')}
      submit={{
        label: t(editing ? 'voicings.capture.save' : 'voicings.capture.create'),
        onSubmit: create,
        reason: missing,
      }}
    >
      <Field
        holds="name"
        label={t('voicings.capture.name')}
        value={name}
        maxLength={60}
        onChange={(name) => change({ name })}
      />
      <div className="-mx-4 lg:-mx-6">
        <Piano
          range={RANGE}
          height={120}
          marks={shapeMarks(shape)}
          selected={new Set(keys)}
          onKeyPress={toggle}
        />
      </div>
      <NoteTiles shape={shape} />
      <MusicPicker
        picks="note"
        className="self-start"
        naming="chord"
        label={t('voicings.capture.root')}
        value={shapeRoot(shape)}
        onChange={(next) => change({ root: pitchClassOf(next) })}
      />
    </Dialog>
  )
}
