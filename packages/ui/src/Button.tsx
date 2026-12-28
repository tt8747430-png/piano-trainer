import { ButtonBase, type ButtonProps } from './ButtonBase'

export type { ButtonIcon, ButtonProps } from './ButtonBase'

export function Button(props: ButtonProps) {
  return <ButtonBase {...props} />
}
