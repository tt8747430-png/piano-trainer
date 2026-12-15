export const FEEDBACK_PREFIX = 'Report: '

export const feedbackText = (message: string): string | null =>
  message.startsWith(FEEDBACK_PREFIX) ? message.slice(FEEDBACK_PREFIX.length) : null
