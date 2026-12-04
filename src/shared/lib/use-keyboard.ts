import { useSyncExternalStore } from 'react'
import {
  keyboardHeight,
  keyboardTop,
  subscribeKeyboard,
  subscribeKeyboardTop,
} from './keyboard-viewport'

export function useKeyboardHeight(): number {
  return useSyncExternalStore(subscribeKeyboard, keyboardHeight, () => 0)
}

export function useKeyboardTop(): number | null {
  return useSyncExternalStore(subscribeKeyboardTop, keyboardTop, () => null)
}
