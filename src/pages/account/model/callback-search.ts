export interface CallbackSearch {
  readonly code?: string
  readonly next?: 'reset' | 'email'
  readonly error?: string
}
