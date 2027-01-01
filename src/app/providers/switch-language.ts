interface Words<L> {
  readonly ready: (locale: L) => Promise<void>
  readonly speak: (locale: L) => unknown
  readonly failed: () => unknown
}

export function switchLanguage<L>(locale: L, { ready, speak, failed }: Words<L>): () => void {
  let left = false
  ready(locale).then(
    () => {
      if (!left) speak(locale)
    },
    () => {
      if (!left) failed()
    },
  )
  return () => {
    left = true
  }
}
