import { meterParts } from '@piano/music'
import { NoteRoll, type Roll } from '@piano/ui/music'
import { type PatternSample } from '@/features/playback'
import { useTranslation } from 'react-i18next'
import { figureBook, PATTERN_NAME_MAX, type PatternDraft } from '@/entities/pattern'
import { localText } from '@/shared/i18n'
import { LAPTOP, useMediaQuery, useLocale } from '@piano/ui/lib'
import { Choice, ScreenHeader, Field, Button } from '@piano/ui'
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
  const { t } = useTranslation(['practice', 'player'])
  const locale = useLocale()
  const { draft, change, sample, save, cancel, savable } = usePatternEditor(start, id)
  const wide = useMediaQuery(LAPTOP)
  const rhName = localText(figureBook().rh.get(draft.rh).name, locale)
  const lhName = localText(figureBook().lh.get(draft.lh).name, locale)
  const acts = (
    <div className="flex w-full gap-2">
      <Button tone="quiet" type="button" className="flex-1" onClick={cancel} size="large">
        {t('practice:patterns.editor.cancel')}
      </Button>
      <Button type="submit" className="flex-1" disabled={!savable} size="large">
        {t('practice:patterns.editor.save')}
      </Button>
    </div>
  )
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader title={title} back />
      <form
        className="-mt-2 flex w-full flex-col gap-4 lg:mt-2 lg:max-w-295"
        onSubmit={(event) => {
          event.preventDefault()
          save()
        }}
      >
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-stretch lg:gap-10">
          <div className="flex flex-col gap-4">
            <Field
              holds="name"
              label={t('practice:patterns.editor.name')}
              value={draft.name}
              maxLength={PATTERN_NAME_MAX}
              onChange={(value) => change({ name: value })}
            />
            <div className="mt-auto hidden lg:flex">{acts}</div>
          </div>
          <div className="card flex flex-col gap-3 p-4">
            {wide ? (
              <span className="text-sm leading-natural font-semibold text-muted-foreground">
                {t('practice:patterns.editor.howItPlays')}
              </span>
            ) : null}
            <NoteRoll
              roll={rollOf(sample)}
              beats={meterParts(sample.music.meter).count}
              className="h-40"
              label={t('practice:patterns.editor.roll', { rh: rhName, lh: lhName })}
            />
          </div>
        </div>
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
                    label: localText(figureBook().rh.get(figure).name, locale),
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
                    label: localText(figureBook().lh.get(figure).name, locale),
                  }))}
                  onChange={(lh) => change({ lh })}
                />
              ))}
            </div>
          </Field>
        </div>
        <div className="lg:hidden">{acts}</div>
      </form>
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
      <span
        aria-hidden
        className="mx-4 text-sm leading-natural font-semibold text-muted-foreground"
      >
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
