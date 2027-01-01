import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  END_TEXT_MAX,
  HEADER_MAX,
  songTitle,
  TITLE_MAX,
  useSaidHeader,
  type HeaderField,
} from '@/entities/piece'
import { Dialog, Field } from '@piano/ui'
import { useEditorState, useEditorActions, useScoreEditorContext } from '@/features/edit-score'

const FIELDS = ['subtitle', 'lyricist', 'composer', 'opus', 'arranger', 'copyright'] as const
type Typed = Readonly<Record<'title' | 'endText' | (typeof FIELDS)[number], string>>

export function CreditsForm() {
  const { view } = useScoreEditorContext()
  const open = view.credits !== null
  return open ? <CreditsLayer key="open" /> : null
}

function CreditsLayer() {
  const { t } = useTranslation(['editor', 'common'])
  const actions = useEditorActions()
  const { meta, view } = useScoreEditorContext()
  const header = useEditorState((state) => state.draft.header)
  const shown = useSaidHeader(header)
  const [written] = useState<Typed>(() => ({
    title: meta.title,
    subtitle: shown?.subtitle ?? '',
    lyricist: shown?.lyricist ?? '',
    composer: shown?.composer ?? '',
    opus: shown?.opus ?? '',
    arranger: shown?.arranger ?? '',
    copyright: shown?.copyright ?? '',
    endText: header?.endText ?? '',
  }))
  const [typed, setTyped] = useState(written)
  const unchanged = JSON.stringify(typed) === JSON.stringify(written)
  const untitled = typed.title !== meta.title && songTitle(typed.title) === null
  const shut = () => view.setCredits(null)
  const leave = () => {
    const from = view.credits
    shut()
    if (from === 'menu') view.setMenu(true)
  }
  const save = () => {
    const lines: Partial<Record<HeaderField, string>> = {}
    for (const field of FIELDS)
      lines[field] = typed[field] === shown?.[field] ? header?.[field] : typed[field]
    const renamed = typed.title === meta.title ? '' : typed.title
    actions.dispatch({ type: 'credits', title: renamed, header: lines, endText: typed.endText })
    shut()
  }
  const field = (name: keyof Typed, rows?: number) => {
    const label =
      name === 'copyright'
        ? t('credits.licence')
        : name === 'endText'
          ? t('credits.endText')
          : t(`scoreSettings.names.${name}`)
    return (
      <Field
        label={label}
        placeholder={name === 'endText' ? t('credits.endTextHint') : undefined}
        value={typed[name]}
        maxLength={name === 'title' ? TITLE_MAX : name === 'endText' ? END_TEXT_MAX : HEADER_MAX}
        rows={rows}
        onChange={(value) => setTyped((was) => ({ ...was, [name]: value }))}
      />
    )
  }
  return (
    <Dialog
      open
      onOpenChange={(next) => (next ? undefined : leave())}
      title={t('credits.title')}
      size="medium"
      submit={{
        label: t('credits.save'),
        reason: untitled
          ? t('common:notYet.title')
          : unchanged
            ? t('common:notYet.change')
            : undefined,
        onSubmit: save,
      }}
    >
      {field('title')}
      {field('subtitle')}
      <div className="grid gap-x-6 gap-y-4 md:grid-cols-2">
        {field('lyricist')}
        {field('composer')}
      </div>
      <div className="grid gap-x-6 gap-y-4 md:grid-cols-2">
        {field('opus')}
        {field('arranger')}
      </div>
      {field('copyright', 3)}
      {field('endText', 4)}
    </Dialog>
  )
}
