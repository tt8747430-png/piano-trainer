const REFUSALS: ReadonlySet<string> = new Set(['NotAllowedError', 'SecurityError'])

export const wasRefused = (error: unknown): boolean =>
  error instanceof DOMException && REFUSALS.has(error.name)
