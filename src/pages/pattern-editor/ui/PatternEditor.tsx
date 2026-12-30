import { meterParts } from '@piano/music'
import type { Figure } from '@piano/music/arrangement'
import { NoteRoll } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import {
  figureBook,
  PATTERN_NAME_MAX,
  type HandFigures,
  type PatternDraft,
} from '@/entities/pattern'
import { localText } from '@/shared/i18n'
import { unbroken, useLocale, type Locale } from '@piano/ui/lib'
import { usePlayback } from '@/shared/lib/services'
import { Button, Field, Group, Picker, PlayButton, ScreenHeader, Toolbar } from '@piano/ui'
import { X } from 'lucide-react'
import { patternRoll } from '../model/pattern-roll'
import { usePatternEditor } from '../model/use-pattern-editor'

const figureGroups = (
  { groups, get }: Pick<HandFigures<Figure>, 'groups' | 'get'>,
  locale: Locale,
) =>
  groups.map(({ name, figures }) => ({
    label: localText(name, locale),
    options: figures.map((figure) => ({
      value: figure,
      label: unbroken(localText(get(figure).name, locale)),
    })),
  }))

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
              roll={patternRoll(sample.music)}
              beats={meterParts(sample.music.meter).count}
              className="h-40"
              label={t('practice:patterns.editor.roll', { rh: rhName, lh: lhName })}
            />
          </div>
        </Group>
        <div className="grid-fields gap-x-10 gap-y-4">
          <Field label={t('practice:patterns.rightHand')}>
            <Picker
              look="bare"
              label={t('practice:patterns.rightHand')}
              value={draft.rh}
              groups={figureGroups(figureBook().rh, locale)}
              onChange={(rh) => change({ rh })}
            />
          </Field>
          <Field label={t('practice:patterns.leftHand')}>
            <Picker
              look="bare"
              label={t('practice:patterns.leftHand')}
              value={draft.lh}
              groups={figureGroups(figureBook().lh, locale)}
              onChange={(lh) => change({ lh })}
            />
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
          {t(
            id === undefined ? 'practice:patterns.editor.create' : 'practice:patterns.editor.save',
          )}
        </Button>
      </Toolbar>
    </div>
  )
}
