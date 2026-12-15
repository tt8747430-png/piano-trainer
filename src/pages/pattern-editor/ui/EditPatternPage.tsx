import { Link, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { isOwnPatternId, selectOwnPattern, usePatterns } from '@/entities/pattern'
import { ButtonLink, NotFound } from '@/shared/ui'
import { PatternEditor } from './PatternEditor'

function Editing({ patternRef }: { patternRef: string }) {
  const { t } = useTranslation(['common', 'practice'])
  const now = usePatterns((state) =>
    isOwnPatternId(patternRef) ? selectOwnPattern(patternRef)(state) : undefined,
  )
  const [pattern] = useState(now)
  if (!pattern) {
    return (
      <NotFound>
        <ButtonLink render={<Link to="/practice/accompaniment" />}>
          {t('common:notFound.toAccompaniment')}
        </ButtonLink>
      </NotFound>
    )
  }
  return (
    <PatternEditor
      title={t('practice:patterns.editor.editTitle')}
      start={{ name: pattern.name, rh: pattern.rh, lh: pattern.lh }}
      id={pattern.id}
    />
  )
}

export function EditPatternPage() {
  const { patternRef } = useParams({
    from: '/shell/practice/accompaniment/patterns/$patternRef/edit',
  })
  return <Editing key={patternRef} patternRef={patternRef} />
}
