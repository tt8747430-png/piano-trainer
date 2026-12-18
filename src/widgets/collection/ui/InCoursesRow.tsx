import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { localText, useListFormat, useLocale } from '@/shared/i18n'
import {
  selectDeviceCourses,
  useDeviceCourses,
  useDeviceCoursesApi,
  type OwnLessonId,
} from '@/entities/course'
import { setInCourse } from '@/features/manage-items'
import { Row, Sheet, SheetContent } from '@/shared/ui'

export function InCoursesRow({ lessonId }: { lessonId: OwnLessonId }) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const list = useListFormat()
  const store = useDeviceCoursesApi()
  const courses = useDeviceCourses(selectDeviceCourses)
  const [open, setOpen] = useState(false)
  if (courses.length === 0) return null
  const named = courses.filter((course) => course.lessons.includes(lessonId))
  return (
    <>
      <Row
        title={t('own.inCourses')}
        value={
          named.length > 0
            ? list(named.map((course) => localText(course.title, locale)))
            : t('own.noCourses')
        }
        opens
        onClick={() => setOpen(true)}
      />
      <Sheet at={{}} open={open} onOpenChange={setOpen}>
        <SheetContent title={t('own.inCourses')}>
          <ul className="flex flex-col rows-hairline overflow-hidden card">
            {courses.map((course) => (
              <li key={course.id}>
                <Row
                  as="check"
                  title={localText(course.title, locale)}
                  checked={course.lessons.includes(lessonId)}
                  onCheckedChange={(inIt) => setInCourse(store, course.id, lessonId, inIt)}
                />
              </li>
            ))}
          </ul>
        </SheetContent>
      </Sheet>
    </>
  )
}
