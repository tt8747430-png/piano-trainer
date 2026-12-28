import { Choice } from './Choice'
import { fitsInARow } from './fits-in-a-row'

export function OptionPicker<V extends string | number>({
  label,
  value,
  options,
  joined = fitsInARow(options),
  onChange,
}: {
  label: string
  value: V
  options: readonly { readonly value: V; readonly label: string }[]
  joined?: boolean
  onChange: (value: V) => void
}) {
  return joined ? (
    <div>
      <Choice size="dense" label={label} options={options} value={value} onChange={onChange} />
    </div>
  ) : (
    <div className="min-w-0 flex-1">
      <Choice
        look="chips"
        className="flex-wrap"
        label={label}
        options={options}
        value={value}
        onChange={onChange}
      />
    </div>
  )
}
