import { meterParts } from '@piano/music'
import { NoteRoll, type Roll } from '@piano/ui/music'
import { type PatternSample } from '@/features/playback'
import { useTranslation } from 'react-i18next'
import { figureBook, PATTERN_NAME_MAX, type PatternDraft } from '@/entities/pattern'
import { localText } from '@/shared/i18n'
import { unbroken, useLocale } from '@piano/ui/lib'
import { usePlayback } from '@/shared/lib/services'
import { Button, Choice, Field, Group, PlayButton, ScreenHeader, Toolbar } from '@piano/ui'
import { X } from 'lucide-react'
import { usePatternEditor } from '../model/use-pattern-editor'

function rollOf({ sounds, music }: PatternSample): Roll {
  const notes = sounds.flatMap((sound) =>
    sound.kind === 'note' && (sound.part === 'rh' || sound.part === 'lh')
      ? [{ at: sound.at, held: sound.duration, midi: sound.midi, hand: sound.part }]
      : [],
  )
  const length = Math.max(...notes.map((note) => note.at + note.held), 1)
  return {
    notes,
    length,
    bars: music.bars.map((_, index) => ({
      at: (index / music.bars.length) * length,
      number: index + 1,
    })),
  }
}

export function PatternEditor({
  title,
  start,
  id,
}: {
  title: string
  start: PatternDraft
  id?: string
}) {
  const { t } = useTranslation(['practice', 'music'])
  const locale = useLocale()
  const { draft, change, sample, save, cancel, savable } = usePatternEditor(start, id)
  const playback = usePlayback<'sample'>()
  const rhName = localText(figureBook().rh.get(draft.rh).name, locale)
  const lhName = localText(figureBook().lh.get(draft.lh).name, locale)
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader title={title} back />
      <form
        className="-mt-2 flex w-full flex-col gap-4 lg:mt-2 lg:max-w-295"
        onSubmit={(event) => {
          event.preventDefault()
          if (savable) save()
        }}
      >
        <div className="lg:w-1/2 lg:pe-5">
          <Field
            holds="name"
            label={t('practice:patterns.editor.name')}
            value={draft.name}
            maxLength={PATTERN_NAME_MAX}
            onChange={(value) => change({ name: value })}
          />
        </div>
        <Group
          title={t('practice:patterns.editor.howItPlays')}
          action={
            <PlayButton
              label={t('music:play')}
              playing={playback.playing === 'sample'}
              onPlay={() => playback.toggle('sample', () => sample.sounds)}
            />
          }
        >
          <div className="p-4">
            <NoteRoll
              roll={rollOf(sample)}
              beats={meterParts(sample.music.meter).count}
              className="h-40"
              label={t('practice:patterns.editor.roll', { rh: rhName, lh: lhName })}
            />
          </div>
        </Group>
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-10">
          <Field label={t('practice:patterns.rightHand')}>
            <div className="flex flex-col gap-3">
              {figureBook().rh.groups.map((group) => (
                <FigureGroup
                  key={group.id}
                  label={localText(group.name, locale)}
                  value={draft.rh}
                  options={group.figures.map((figure) => ({
                    value: figure,
                    label: unbroken(localText(figureBook().rh.get(figure).name, locale)),
                  }))}
                  onChange={(rh) => change({ rh })}
                />
              ))}
            </div>
          </Field>
          <Field label={t('practice:patterns.leftHand')}>
            <div className="flex flex-col gap-3">
              {figureBook().lh.groups.map((group) => (
                <FigureGroup
                  key={group.id}
                  label={localText(group.name, locale)}
                  value={draft.lh}
                  options={group.figures.map((figure) => ({
                    value: figure,
                    label: unbroken(localText(figureBook().lh.get(figure).name, locale)),
                  }))}
                  onChange={(lh) => change({ lh })}
                />
              ))}
            </div>
          </Field>
        </div>
      </form>
      <Toolbar at="page" label={title}>
        <Button icon={X} onClick={cancel}>
          {t('practice:patterns.editor.cancel')}
        </Button>
        <Button
          tone="primary"
          reason={savable ? undefined : t('practice:patterns.editor.nameFirst')}
          onClick={save}
        >
          {t('practice:patterns.editor.save')}
        </Button>
      </Toolbar>
    </div>
  )
}

function FigureGroup<V extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: V
  options: readonly { value: V; label: string }[]
  onChange: (value: V) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <span aria-hidden className="text-sm leading-natural font-semibold text-muted-foreground">
        {label}
      </span>
      <Choice
        look="chips"
        label={label}
        value={options.some((option) => option.value === value) ? value : null}
        options={options}
        onChange={onChange}
      />
    </div>
  )
}
