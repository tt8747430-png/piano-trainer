import { cn } from '@piano/ui/lib'
import { lineWords, type Span } from '../model/lyric-lines'
import type { SungPlace } from '../model/sung-place'
import { AREA_HOOK } from '@piano/ui'

function Wait({ progress }: { progress: number }) {
  return (
    <div data-slot="wait" aria-hidden className="flex h-7 items-center justify-center">
      <div className="relative h-1 w-16 rounded-full bg-muted">
        <div
          className="absolute inset-0 origin-left rounded-control bg-foreground transition-transform duration-quick ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${progress})` }}
        />
        <div
          className="absolute inset-0 transition-transform duration-quick ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(${progress * 100}%)` }}
        >
          <span className="absolute top-1/2 left-0 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" />
        </div>
      </div>
    </div>
  )
}

export function SungLines({ place, written }: { place: SungPlace; written: Span }) {
  return (
    <div
      data-song-text
      {...AREA_HOOK.on('words')}
      className="flex flex-col gap-2 text-center text-lg sm:text-xl landscape-phone:gap-1 landscape-phone:text-base landscape-phone:leading-tight"
    >
      {place.kind === 'line' ? (
        <p data-slot="sung-line" className="font-semibold landscape-phone:truncate">
          {(place.line.words[0] ?? []).map(({ text, at }, i) => {
            const sung = at < written.to
            return (
              <span
                key={i}
                data-sung={sung ? '' : undefined}
                className={cn(
                  'transition-colors duration-quick hover:duration-0 ease-out',
                  sung ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {i > 0 ? ' ' : ''}
                {text}
              </span>
            )
          })}
        </p>
      ) : (
        <Wait progress={place.progress} />
      )}
      {place.coming ? (
        <p data-slot="coming-line" className="text-muted-foreground landscape-phone:truncate">
          {lineWords(place.coming)}
        </p>
      ) : null}
    </div>
  )
}
