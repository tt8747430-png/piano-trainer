import { dataHook } from '@/shared/lib'

export const PICKER_START_HOOK = dataHook('picker-start')
export type PickerStart = ReturnType<typeof PICKER_START_HOOK.on>
