import { useListFormat, useLocale } from '@piano/ui/lib'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { localText } from '@/shared/i18n'
import { useCoursesRepository, useEditableCourses } from '@/entities/course'
import { Row, Sheet, SheetContent } from '@piano/ui'

export function InCoursesRow({ lessonId }: { lessonId: string }) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const list = useListFormat()
  const repository = useCoursesRepository()
  const courses = useEditableCourses()
  const [open, setOpen] = useState(false)
  if (courses.length === 0) return null
  const named = courses.filter((course) => holds(course.lessons, lessonId))
  return (
    <>
      <Row
        title={t('personal.inCourses')}
        value={
          named.length > 0
            ? list(named.map((course) => localText(course.title, locale)))
            : t('personal.noCourses')
        }
        opens
        onClick={() => setOpen(true)}
      />
      <Sheet laptop="popover" open={open} onOpenChange={setOpen}>
        <SheetContent title={t('personal.inCourses')}>
          <ul className="flex flex-col rows-hairline overflow-hidden card">
            {courses.map((course) => (
              <li key={course.id}>
                <Row
                  as="check"
                  title={localText(course.title, locale)}
                  checked={holds(course.lessons, lessonId)}
                  onCheckedChange={(inIt) =>
                    repository.editing(course.id)?.holdLesson(course.id, lessonId, inIt)
                  }
                />
              </li>
            ))}
          </ul>
        </SheetContent>
      </Sheet>
    </>
  )
}

const holds = (lessons: readonly { readonly id: string }[], id: string) =>
  lessons.some((lesson) => lesson.id === id)
