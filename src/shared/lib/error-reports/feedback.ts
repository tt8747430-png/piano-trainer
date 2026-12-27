import { REPORT_MESSAGE_MAX } from '@/shared/api/errors'

export const FEEDBACK_PREFIX = 'Report: '
export const FEEDBACK_MAX = REPORT_MESSAGE_MAX - FEEDBACK_PREFIX.length

export const feedbackText = (message: string): string | null =>
  message.startsWith(FEEDBACK_PREFIX) ? message.slice(FEEDBACK_PREFIX.length) : null
