import { usePageText } from './page-text'

export function ScoreEndText({ text }: { text: string }) {
  const style = usePageText()
  return (
    <p
      data-slot="score-end-text"
      style={style}
      className="font-(family-name:--credits-font) text-base/[22px] wrap-break-word whitespace-pre-line text-pretty"
    >
      {text}
    </p>
  )
}
