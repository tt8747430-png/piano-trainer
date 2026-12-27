import { dataHook } from './lib/data-hook'

export const PICKER_START_HOOK = dataHook('picker-start')
export type PickerStart = ReturnType<typeof PICKER_START_HOOK.on>
