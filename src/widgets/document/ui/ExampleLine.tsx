import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { LessonBlock, LessonExample } from '@/entities/lesson'
import { Field } from '@piano/ui'
import { blockExampleProblem, typedExample, withBlockExample } from '../model/block-examples'

export function ExampleLine({
  block,
  example,
  onChange,
}: {
  block: LessonBlock
  example: LessonExample
  onChange: (block: LessonBlock) => void
}) {
  const { t } = useTranslation('learn')
  const [typed, setTyped] = useState(example.text)
  const problem = blockExampleProblem(block, example)
  return (
    <Field
      label={t(`edit.example.${example.kind}`)}
      info={t(`edit.example.${example.kind}Info`)}
      value={typedExample(block, example, typed)}
      holds="code"
      problem={
        problem === null
          ? undefined
          : problem === ''
            ? t('edit.example.empty')
            : t('edit.example.unread', { word: problem })
      }
      onChange={(text) => {
        setTyped(text)
        onChange(withBlockExample(block, example, text))
      }}
    />
  )
}
