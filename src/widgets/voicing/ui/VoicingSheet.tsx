import { MusicPicker } from '@piano/ui/music'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import {
  keptShape,
  selectVoicings,
  useVoicings,
  useVoicingsStoreApi,
  VOICING_NAME_MAX,
  type SavedVoicing,
} from '@/entities/voicing-library'
import {
  saveNewVoicing,
  saveVoicingShape,
  shapeMarks,
  useVoicingWords,
} from '@/features/manage-voicings'
import {
  ConnectPiano,
  isHandful,
  isMidiConnected,
  Piano,
  useChordInHand,
  useChordsPlayedIn,
  useMidiConnection,
} from '@/features/playback'
import { createVisitState } from '@/shared/lib'
import { useHearChord } from '@/shared/lib/services'
import {
  canKeep,
  keysAround,
  likelyRoot,
  MIDDLE_C,
  pitchClass,
  pitchClassOf,
  shapeRoot,
} from '@piano/music'
import { Button, confirm, Dialog, Field, Group, PlayButton, say } from '@piano/ui'
import { Undo2 } from 'lucide-react'
import { NoteTiles } from './NoteTiles'
import {
  afterPlayed,
  afterTap,
  lastStep,
  playedShape,
  takenBack,
  withRoot,
  type ShapeStep,
  type ShapeSteps,
} from '../model/shape-steps'

interface Draft {
  readonly steps: ShapeSteps
  readonly name: string | null
  readonly saved: boolean
}

const draftOf = (start: ShapeStep, name: string | null = null): Draft => ({
  steps: [start],
  name,
  saved: false,
})

const BLANK = draftOf({ keys: [], root: null })

const useDraft = createVisitState<Draft>()

const RANGE = keysAround(MIDDLE_C, [12, 12], [12, 12])

export function VoicingSheet({
  open,
  editing,
  played,
  onClose,
}: {
  open: boolean
  editing?: SavedVoicing | undefined
  played?: ShapeStep
  onClose: () => void
}) {
  const { t } = useTranslation(['practice', 'music'])
  const store = useVoicingsStoreApi()
  const voicings = useVoicings(selectVoicings)
  const words = useVoicingWords()
  const opening = useId()
  const [draft, setDraft] = useDraft(
    editing || played ? opening : 'new',
    editing ? draftOf(editing, editing.name) : played ? draftOf(played) : BLANK,
  )
  if (open && draft.saved) setDraft(BLANK)
  const { steps, name: typed } = draft
  const change = (next: Partial<Draft>) => setDraft((now) => ({ ...now, ...next }))
  const step = (next: (steps: ShapeSteps) => ShapeSteps) =>
    setDraft((now) => ({ ...now, steps: next(now.steps) }))
  const inHand = useChordInHand()
  const shown =
    open && inHand.length > 0 && !isHandful(inHand)
      ? playedShape(lastStep(steps), inHand)
      : lastStep(steps)
  const { keys } = shown
  const hearing = useHearChord(keys)
  const connected = isMidiConnected(useMidiConnection().connection)
  useChordsPlayedIn({
    on: open,
    onChord: (together) => step((now) => afterPlayed(now, together)),
    onTakeBack: () => step(takenBack),
    onPlay: hearing.toggle,
  })
  const root = shown.root ?? (keys.length > 0 ? likelyRoot(keys) : pitchClass(0))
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
  }
  const close = () => {
    change({ saved: true })
    onClose()
  }
  const create = (then: () => void) => {
    const same = keptShape(voicings, shape, editing?.id)
    const done = () => {
      save()
      then()
    }
    if (!same) return done()
    void confirm({
      title: t('voicings.same.title'),
      body: t('voicings.same.body', { name: same.name }),
      action: t('voicings.same.save'),
      destructive: false,
    }).then((yes) => {
      if (yes) done()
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
        onSubmit: () => create(close),
        reason: missing,
        ...(editing || played
          ? {}
          : {
              another: {
                label: t('voicings.capture.another'),
                onSubmit: () => create(() => setDraft(BLANK)),
              },
            }),
      }}
    >
      <Field
        holds="name"
        label={t('voicings.capture.name')}
        value={name}
        maxLength={VOICING_NAME_MAX}
        onChange={(name) => change({ name })}
      />
      <div className="-mx-4 lg:-mx-6">
        <Piano
          range={RANGE}
          height={120}
          marks={shapeMarks(shape)}
          selected={new Set(keys)}
          onKeyPress={(key) => step((now) => afterTap(now, key))}
        />
      </div>
      <Group
        surface="bare"
        title={t('voicings.capture.notes')}
        info={connected ? t('voicings.capture.how') : undefined}
        action={
          <span className="flex min-h-11 items-center gap-1">
            {steps.length > 1 ? (
              <Button
                icon={Undo2}
                label={t('voicings.capture.takeBack')}
                onClick={() => step(takenBack)}
              />
            ) : null}
            {keys.length > 0 ? (
              <PlayButton
                label={t('music:play')}
                playing={hearing.playing}
                onPlay={hearing.toggle}
              />
            ) : null}
          </span>
        }
      >
        <NoteTiles shape={shape} />
      </Group>
      <ConnectPiano />
      <MusicPicker
        picks="note"
        className="self-start"
        naming="chord"
        label={t('voicings.capture.root')}
        value={shapeRoot(shape)}
        onChange={(next) => step((now) => withRoot(now, pitchClassOf(next)))}
      />
    </Dialog>
  )
}
