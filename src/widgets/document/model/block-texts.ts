import type { LocalText } from '@piano/ui/lib'
import type { LessonBlock } from '@/entities/lesson'
import { isLocalText } from '@/shared/i18n'
import { isRecord } from '@/shared/lib'
import { carriedBlockOf } from './carried'

type ChangeText = (text: LocalText, marked: boolean) => LocalText

const MARKED_IN: Readonly<Record<string, boolean>> = { ask: true, rows: true }

function changed(value: unknown, change: ChangeText, marked: boolean): unknown {
  if (isLocalText(value)) return change(value, marked)
  if (Array.isArray(value)) return value.map((each) => changed(each, change, marked))
  if (!isRecord(value)) return value
  return Object.fromEntries(
    Object.entries(value).map(([key, each]) => [
      key,
      changed(each, change, MARKED_IN[key] ?? false),
    ]),
  )
}

export const withTexts = (block: LessonBlock, change: ChangeText): LessonBlock =>
  carriedBlockOf(changed(block, change, false)) ?? block
