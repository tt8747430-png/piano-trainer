interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string
}

declare const __APP_BUILD__: string
declare const __APP_VERSION__: string

declare module 'virtual:content-snapshot' {
  const rows: unknown
  export default rows
}

declare module 'virtual:lesson-texts' {
  const rows: unknown
  export default rows
}

declare module 'virtual:kit-options' {
  const parts: Readonly<
    Record<
      string,
      {
        readonly from: string
        readonly options: readonly {
          readonly name: string
          readonly type: string
          readonly required: boolean
          readonly preset?: string
          readonly values?: readonly (string | number)[]
        }[]
      }
    >
  >
  export default parts
}
