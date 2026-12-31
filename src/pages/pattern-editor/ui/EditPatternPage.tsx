import { useLocale } from '@piano/ui/lib'
import { Link, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePattern, usePatternEditing } from '@/entities/pattern'
import { localText } from '@/shared/i18n'
import { StatusMessage, Button } from '@piano/ui'
import { PatternEditor } from './PatternEditor'

function Editing({ patternId }: { patternId: string }) {
  const { t } = useTranslation(['common', 'practice'])
  const locale = useLocale()
  const now = usePattern(patternId)
  const editable = usePatternEditing(patternId) !== undefined
  const [pattern] = useState(editable ? now : undefined)
  if (!pattern) {
    return (
      <StatusMessage
        look="screen"
        kind="missing"
        action={
          <Button tone="outline" size="large" render={<Link to="/practice/accompaniment" />}>
            {t('common:notFound.toAccompaniment')}
          </Button>
        }
      />
    )
  }
  return (
    <PatternEditor
      title={t('practice:patterns.editor.editTitle')}
      start={{ name: localText(pattern.name, locale), rh: pattern.rh, lh: pattern.lh }}
      id={pattern.id}
    />
  )
}

export function EditPatternPage() {
  const { patternId } = useParams({
    from: '/shell/practice/accompaniment/patterns/$patternId/edit',
  })
  return <Editing key={patternId} patternId={patternId} />
}
