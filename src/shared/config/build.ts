export const APP_BUILD: string = __APP_BUILD__
export const APP_VERSION: string = __APP_VERSION__
export const EXPLORE_SAMPLES: boolean =
  import.meta.env.DEV && import.meta.env.VITE_EXPLORE_SAMPLES === 'true'

// Content files (a piece's recording) live in the public `content` Storage bucket; a row names a path in it.
export const CONTENT_FILES_URL: string = `${import.meta.env.VITE_SUPABASE_URL ?? ''}/storage/v1/object/public/content`
