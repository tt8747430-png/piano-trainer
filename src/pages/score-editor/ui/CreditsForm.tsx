import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { HEADER_MAX, TITLE_MAX, type HeaderField } from '@/entities/piece'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
import { DialogField, FormDialog, PhonePage } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'

/** The credits typed here, in the board's order (`_CRED`): what prints under the title, then the licence. */
const FIELDS = ['subtitle', 'lyricist', 'composer', 'arranger', 'copyright'] as const
type Typed = Readonly<Record<'title' | (typeof FIELDS)[number], string>>

/**
 * Credits (item 23; R74 "Credits a page"; Flat's Edit Score Credits, FLAT_SETTINGS_TOOLS_FLOWS §1.3):
 * Title, Subtitle, Lyricist and Composer (side by side on a laptop), Arranger and the Licence text,
 * the board's `_CRED`. On a phone a page of its own over the score (THINGPAGE: Back, the fields and
 * Save at the foot's end in one 560 column); on a laptop a form centred over the score, 640 wide,
 * Cancel and Save at its foot (CREDDLG). Saved together as one Undo step; Back, Cancel or Esc leave
 * it unsaved. Back returns to the menu it was opened from.
 */
export function CreditsForm() {
  const { view } = useScoreEditorContext()
  const open = view.credits !== null
  // A fresh form each time it opens, filled from the score as it stands.
  return open ? <CreditsLayer key="open" /> : null
}

function CreditsLayer() {
  const { t } = useTranslation('editor')
  const { actions, meta, view } = useScoreEditorContext()
  const laptop = useMediaQuery(LAPTOP)
  const header = useEditorState((state) => state.draft.header)
  const [typed, setTyped] = useState<Typed>(() => ({
    title: meta.title,
    subtitle: header?.subtitle ?? '',
    lyricist: header?.lyricist ?? '',
    composer: header?.composer ?? '',
    arranger: header?.arranger ?? '',
    copyright: header?.copyright ?? '',
  }))
  const shut = () => view.setCredits(null)
  const back = () => {
    const from = view.credits
    shut()
    if (from === 'menu') view.setGear('main')
  }
  const save = () => {
    const lines: Partial<Record<HeaderField, string>> = {}
    for (const field of FIELDS) lines[field] = typed[field]
    actions.dispatch({ type: 'credits', title: typed.title, header: lines })
    shut()
  }
  const field = (name: keyof Typed, rows?: number) => {
    const label = name === 'copyright' ? t('credits.licence') : t(`scoreSettings.names.${name}`)
    return (
      <DialogField
        label={label}
        placeholder={label}
        value={typed[name]}
        maxLength={name === 'title' ? TITLE_MAX : HEADER_MAX}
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
      {field('arranger')}
      {field('copyright', 3)}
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
    <PhonePage
      open
      title={t('credits.title')}
      onBack={back}
      onOpenChange={(next) => (next ? undefined : back())}
    >
      {fields}
      <div className="flex justify-end">
        <Button className="h-11 rounded-pill px-5 font-bold" onClick={save}>
          {t('credits.save')}
        </Button>
      </div>
    </PhonePage>
  )
}
