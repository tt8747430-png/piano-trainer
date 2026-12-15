import type { FolderLook } from '@/entities/library'
import type { Lesson } from '@/entities/lesson'
import type { LocalText } from '@/shared/i18n'

export interface OwnCourseTemplate {
  readonly id: string
  readonly title: LocalText
  readonly line: LocalText
  readonly look: FolderLook
  readonly lessons: readonly Lesson[]
}
