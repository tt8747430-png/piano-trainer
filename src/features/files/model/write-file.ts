interface WriteOutcome {
  readonly written: () => void
  readonly failed: (error: unknown) => void
}

export async function writeFile(
  write: () => void | Promise<void>,
  { written, failed }: WriteOutcome,
): Promise<void> {
  try {
    await write()
  } catch (error) {
    failed(error)
    return
  }
  written()
}
