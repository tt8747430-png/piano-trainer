import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { localText, useListFormat, useLocale } from '@/shared/i18n'
import { useCoursesRepository, useEditableCourses } from '@/entities/course'
import { Row, Sheet, SheetContent } from '@/shared/ui'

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
      <Sheet at={{}} open={open} onOpenChange={setOpen}>
        <SheetContent title={t('personal.inCourses')}>
          <ul className="flex flex-col rows-hairline overflow-hidden card">
            {courses.map((course) => (
              <li key={course.id}>
                <Row
                  as="check"
                  title={localText(course.title, locale)}
                  checked={holds(course.lessons, lessonId)}
                  onCheckedChange={(inIt) =>
                    repository.editing(course.id)?.save(course.id, {
                      lessons: inIt
                        ? [...course.lessons.map((lesson) => lesson.id), lessonId]
                        : course.lessons.flatMap((lesson) =>
                            lesson.id === lessonId ? [] : [lesson.id],
                          ),
                    })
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
