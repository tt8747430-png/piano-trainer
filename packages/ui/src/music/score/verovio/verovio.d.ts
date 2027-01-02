declare module 'verovio/wasm' {
  export interface VerovioModule {
    FS_unlink(path: string): void
    FS_createDataFile(
      path: string,
      name: null,
      data: Uint8Array,
      canRead: boolean,
      canWrite: boolean,
      canOwn: boolean,
    ): void
  }
  export const fontPacks: Readonly<Partial<Record<string, string>>>
  const createVerovioModule: () => Promise<VerovioModule>
  export default createVerovioModule
}

declare module 'verovio/esm' {
  export class VerovioToolkit {
    static readonly instances: readonly VerovioToolkit[]
    constructor(module: unknown)
    resetOptions(): void
    setOptions(options: Record<string, unknown>): void
    loadData(data: string): boolean
    getPageCount(): number
    renderToSVG(page?: number, xmlDeclaration?: boolean): string
    getLog(): string
  }
}
