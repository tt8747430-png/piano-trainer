import { usePageText } from './page-text'

export function SheetEndText({ text }: { text: string }) {
  const style = usePageText()
  return (
    <p
      data-slot="sheet-end-text"
      style={style}
      className="font-(family-name:--credits-font) text-base/[22px] wrap-break-word whitespace-pre-line text-pretty"
    >
      {text}
    </p>
  )
}
