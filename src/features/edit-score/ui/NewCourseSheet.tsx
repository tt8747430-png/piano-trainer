import { useLocale } from '@piano/ui/lib'
import { localText } from '@/shared/i18n'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { COURSE_WEEKS, courseIds, courseShelves } from '@/entities/course'
import { STAGES, type Stage } from '@/entities/step'
import { Choice, Stepper, Group, Dialog, Field } from '@piano/ui'
import { useCreateCourse } from '../model/use-create-course'

export function NewCourseSheet({
  open,
  onOpenChange,
  shelf: onShelf,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  shelf?: string | undefined
}) {
  const { t } = useTranslation(['learn', 'common'])
  const locale = useLocale()
  const create = useCreateCourse()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const shelves = courseShelves()
  const [shelf, setShelf] = useState(onShelf ?? shelves[0]?.key ?? '')
  const [stage, setStage] = useState<Stage>('beginner')
  const [weeks, setWeeks] = useState(4)
  const [creating, setCreating] = useState(false)
  const [failed, setFailed] = useState(false)
  const make = async () => {
    setCreating(true)
    setFailed(false)
    const made = await create({ name, shelf, stage, weeks }, [...courseIds(), 'new'])
    setCreating(false)
    if (!made.ok) return setFailed(true)
    onOpenChange(false)
    await navigate({ to: '/courses/$courseId/edit', params: { courseId: made.value } })
  }
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('learn:edit.course.new')}
      submit={{
        label: t('learn:edit.course.create'),
        onSubmit: () => void make(),
        disabled: name.trim() === '',
        busy: creating,
        error: failed ? t('learn:edit.course.createFailed') : null,
      }}
    >
      <Field holds="name" label={t('learn:edit.course.name')} value={name} onChange={setName} />
      <Group surface="bare" tag="h3" title={t('learn:edit.course.shelf')}>
        <Choice
          look="chips"
          label={t('learn:edit.course.shelf')}
          value={shelf}
          options={shelves.map(({ key, name }) => ({ value: key, label: localText(name, locale) }))}
          onChange={setShelf}
        />
      </Group>
      <Group surface="bare" tag="h3" title={t('learn:edit.course.stage')}>
        <Choice
          look="chips"
          label={t('learn:edit.course.stage')}
          value={stage}
          options={STAGES.map((value) => ({ value, label: t(`common:stage.${value}`) }))}
          onChange={setStage}
        />
      </Group>
      <Group surface="bare" tag="h3" title={t('learn:edit.course.weeks')}>
        <Stepper
          label={t('learn:edit.course.weeks')}
          value={weeks}
          min={COURSE_WEEKS[0] ?? 1}
          max={COURSE_WEEKS.at(-1) ?? 24}
          format={(count) => t('learn:course.weekCount', { count })}
          decrease={t('learn:edit.course.fewerWeeks')}
          increase={t('learn:edit.course.moreWeeks')}
          onChange={setWeeks}
        />
      </Group>
    </Dialog>
  )
}
