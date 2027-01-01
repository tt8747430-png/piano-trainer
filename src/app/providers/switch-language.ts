interface Words<L> {
  readonly ready: (locale: L) => Promise<void>
  readonly speak: (locale: L) => unknown
}

export function switchLanguage<L>(locale: L, { ready, speak }: Words<L>): () => void {
  let left = false
  void ready(locale).then(() => {
    if (!left) speak(locale)
  })
  return () => {
    left = true
  }
}
