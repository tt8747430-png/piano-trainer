import { useRef, type ReactElement } from 'react'

export function useFileChooser({
  accept,
  several = false,
  onChoose,
}: {
  accept: string
  several?: boolean
  onChoose: (files: readonly [File, ...File[]]) => void
}): { readonly input: ReactElement; readonly open: () => void } {
  const field = useRef<HTMLInputElement>(null)
  const input = (
    <input
      ref={field}
      type="file"
      accept={accept}
      multiple={several}
      hidden
      tabIndex={-1}
      onChange={(event) => {
        const [first, ...rest] = event.target.files ?? []
        event.target.value = ''
        if (first) onChoose([first, ...rest])
      }}
    />
  )
  return { input, open: () => field.current?.click() }
}
