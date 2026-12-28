export const APP_BUILD: string = __APP_BUILD__
export const LOCAL_BUILD: boolean = APP_BUILD === 'dev'
export const APP_VERSION: string = __APP_VERSION__
export const CONTENT_FILES_URL: string = `${import.meta.env.VITE_SUPABASE_URL ?? ''}/storage/v1/object/public/content`
