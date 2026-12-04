export interface ErrorReport {
  readonly message: string
  readonly stack: string
  readonly path: string
}

export interface ErrorReporter {
  report(report: ErrorReport): void
}
