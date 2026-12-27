import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  END_TEXT_MAX,
  HEADER_MAX,
  TITLE_MAX,
  useSaidHeader,
  type HeaderField,
} from '@/entities/piece'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { DialogField, FormDialog } from '@piano/ui'
import { PhonePage } from '@/shared/ui'
import { Button } from '@piano/ui/primitives/button'
import { useEditorState, useScoreEditorContext } from '@/features/edit-score'

const FIELDS = ['subtitle', 'lyricist', 'composer', 'opus', 'arranger', 'copyright'] as const
type Typed = Readonly<Record<'title' | 'endText' | (typeof FIELDS)[number], string>>

export function CreditsForm() {
  const { view } = useScoreEditorContext()
  const open = view.credits !== null
  return open ? <CreditsLayer key="open" /> : null
}

function CreditsLayer() {
  const { t } = useTranslation('editor')
  const { actions, meta, view } = useScoreEditorContext()
  const laptop = useMediaQuery(LAPTOP)
  const header = useEditorState((state) => state.draft.header)
  const shown = useSaidHeader(header)
  const [typed, setTyped] = useState<Typed>(() => ({
    title: meta.title,
    subtitle: shown?.subtitle ?? '',
    lyricist: shown?.lyricist ?? '',
    composer: shown?.composer ?? '',
    opus: shown?.opus ?? '',
    arranger: shown?.arranger ?? '',
    copyright: shown?.copyright ?? '',
    endText: header?.endText ?? '',
  }))
  const shut = () => view.setCredits(null)
  const back = () => {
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
      <DialogField
        label={label}
        {...(name === 'endText' ? { placeholder: t('credits.endTextHint') } : {})}
        value={typed[name]}
        maxLength={name === 'title' ? TITLE_MAX : name === 'endText' ? END_TEXT_MAX : HEADER_MAX}
        {...(rows ? { rows } : {})}
        onValue={(value) => setTyped((was) => ({ ...was, [name]: value }))}
      />
    )
  }
  const fields = (
    <>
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
    </>
  )
  if (laptop)
    return (
      <FormDialog
        open
        onOpenChange={(next) => (next ? undefined : shut())}
        title={t('credits.title')}
        width={640}
        saveLabel={t('credits.save')}
        onSave={save}
      >
        <div className="flex flex-col gap-4">{fields}</div>
      </FormDialog>
    )
  return (
    <PhonePage open title={t('credits.title')} onBack={back}>
      {fields}
      <div className="flex justify-end">
        <Button className="h-11 rounded-pill px-5 font-bold" onClick={save}>
          {t('credits.save')}
        </Button>
      </div>
    </PhonePage>
  )
}
