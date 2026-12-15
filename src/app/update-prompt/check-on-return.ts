export function checkOnReturn(
  registration: { update(): Promise<unknown> },
  page: EventTarget & Pick<Document, 'visibilityState'> = document,
): void {
  page.addEventListener('visibilitychange', () => {
    if (page.visibilityState === 'visible') registration.update().catch(() => undefined)
  })
}
