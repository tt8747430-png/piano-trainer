import type { FolderLook } from '@/entities/library/@x/own-lessons'
import type { Lesson } from '@/entities/lesson/@x/own-lessons'
import type { LocalText } from '@/shared/i18n'

export interface OwnCourseTemplate {
  readonly id: string
  readonly title: LocalText
  readonly line: LocalText
  readonly look: FolderLook
  readonly lessons: readonly Lesson[]
}
