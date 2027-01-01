import { useEffect, useEffectEvent } from 'react'

interface LaunchParams {
  readonly files?: readonly { readonly getFile: () => Promise<File> }[]
}

declare global {
  interface Window {
    readonly launchQueue?: {
      readonly setConsumer: (consumer: (params: LaunchParams) => void) => void
    }
  }
}

export function useOpenedFiles(onFiles: (files: readonly File[]) => void): void {
  const opened = useEffectEvent(onFiles)
  useEffect(() => {
    window.launchQueue?.setConsumer(({ files = [] }) => {
      if (files.length === 0) return
      void Promise.all(files.map((file) => file.getFile())).then(opened)
    })
  }, [])
}
